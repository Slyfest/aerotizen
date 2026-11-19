// Jellyfin Quick Connect: the TV shows a short code, the user approves it in Jellyfin on a phone or
// computer where they are already signed in, and the TV receives an access token for that user.
// No API key or user name has to be typed with the remote.
//
// Flow: POST /QuickConnect/Initiate → { Code, Secret }; poll GET /QuickConnect/Connect?Secret=…
// until Authenticated; then POST /Users/AuthenticateWithQuickConnect { Secret } → { AccessToken, User }.

export const JELLYFIN_CLIENT = "AeroTizen";
const CLIENT_VERSION = "1.0";
const DEVICE_NAME = "Samsung TV";
const TIMEOUT_MS = 8_000;
const POLL_MS = 3_000;
// Jellyfin forgets an unused code after a few minutes; stop asking well before the user gives up.
const GIVE_UP_MS = 5 * 60 * 1000;

type JsonRequest = Pick<
  XMLHttpRequest,
  | "abort"
  | "onabort"
  | "onerror"
  | "onload"
  | "ontimeout"
  | "open"
  | "responseText"
  | "send"
  | "setRequestHeader"
  | "status"
  | "timeout"
>;

export type QuickConnectState =
  | { readonly kind: "starting" }
  | { readonly code: string; readonly kind: "waiting" }
  | { readonly kind: "signedIn"; readonly token: string; readonly userId: string; readonly userName: string }
  | { readonly detail: string; readonly kind: "failed"; readonly reason: FailureReason };

/** Why sign-in stopped. `detail` names the step and what the server answered, for troubleshooting. */
export type FailureReason = "disabled" | "expired" | "rejected" | "unreachable";

const STEP = { connect: "Connect", initiate: "Initiate", signIn: "Sign-in" } as const;
const described = (step: keyof typeof STEP, status: number) =>
  STEP[step] + ": " + (status ? "HTTP " + status : "no response");

interface Dependencies {
  createRequest(): JsonRequest;
  now(): number;
  timers: Pick<Window, "clearTimeout" | "setTimeout">;
}

/** The identification Jellyfin expects from every client, plus the token once signed in. */
export const authorization = (deviceId: string, token?: string) =>
  'MediaBrowser Client="' +
  JELLYFIN_CLIENT +
  '", Device="' +
  DEVICE_NAME +
  '", DeviceId="' +
  deviceId +
  '", Version="' +
  CLIENT_VERSION +
  '"' +
  (token ? ', Token="' + token + '"' : "");

/** A random ID Jellyfin uses to tell this TV apart from other devices; generated once and kept. */
export const newDeviceId = (random: () => number = Math.random) =>
  "aerotizen-" +
  Array.from({ length: 16 }, () =>
    Math.floor(random() * 16)
      .toString(16)
      .slice(0, 1),
  ).join("");

export const createJellyfinQuickConnect = ({ createRequest, now, timers }: Dependencies) => {
  // Starts a sign-in and reports each step. Returns a function that stops it.
  return (server: string, deviceId: string, update: (state: QuickConnectState) => void) => {
    let stopped = false;
    let pollTimer: number | undefined;
    let current: JsonRequest | undefined;
    const startedAt = now();

    const report = (state: QuickConnectState) => {
      if (!stopped) {
        update(state);
      }
    };
    const fail = (reason: FailureReason, detail: string) => {
      report({ kind: "failed", reason, detail });
      stop();
    };
    const call = (
      method: "GET" | "POST",
      path: string,
      body: unknown,
      done: (status: number, value?: unknown) => void,
    ) => {
      let request: JsonRequest;
      try {
        request = createRequest();
      } catch {
        done(0);
        return;
      }
      current = request;
      let settled = false;
      const finish = (status: number, value?: unknown) => {
        if (settled || stopped) {
          return;
        }
        settled = true;
        current = undefined;
        done(status, value);
      };
      request.onload = () => {
        let value: unknown;
        try {
          value = request.responseText ? (JSON.parse(request.responseText) as unknown) : undefined;
        } catch {
          value = undefined;
        }
        finish(request.status, value);
      };
      request.onerror = request.ontimeout = request.onabort = () => finish(0);
      try {
        request.open(method, server + path, true);
        request.timeout = TIMEOUT_MS;
        request.setRequestHeader("Authorization", authorization(deviceId));
        if (body !== undefined) {
          request.setRequestHeader("Content-Type", "application/json");
        }
        request.send(body === undefined ? null : JSON.stringify(body));
      } catch {
        finish(0);
      }
    };

    const exchange = (secret: string) => {
      call("POST", "/Users/AuthenticateWithQuickConnect", { Secret: secret }, (status, value) => {
        const result = value as { AccessToken?: unknown; User?: { Id?: unknown; Name?: unknown } } | undefined;
        if (status !== 200 || typeof result?.AccessToken !== "string" || typeof result.User?.Id !== "string") {
          // The code was approved but Jellyfin would not hand over a token.
          fail("rejected", described("signIn", status));
          return;
        }
        report({
          kind: "signedIn",
          token: result.AccessToken,
          userId: result.User.Id,
          userName: typeof result.User.Name === "string" ? result.User.Name : "",
        });
        stop();
      });
    };

    const poll = (secret: string) => {
      if (now() - startedAt > GIVE_UP_MS) {
        fail("expired", "Connect: no approval after 5 minutes");
        return;
      }
      call("GET", "/QuickConnect/Connect?Secret=" + encodeURIComponent(secret), undefined, (status, value) => {
        if (status === 200 && (value as { Authenticated?: unknown } | undefined)?.Authenticated === true) {
          exchange(secret);
          return;
        }
        if (status === 401 || status === 404) {
          // Quick Connect was switched off, or the code expired on the server.
          fail(status === 401 ? "disabled" : "expired", described("connect", status));
          return;
        }
        // Not approved yet, or a passing network hiccup: ask again shortly.
        pollTimer = timers.setTimeout(() => poll(secret), POLL_MS);
      });
    };

    function stop() {
      stopped = true;
      timers.clearTimeout(pollTimer);
      const request = current;
      current = undefined;
      try {
        request?.abort();
      } catch {
        /* Nothing more to stop. */
      }
    }

    const waitFor = (code: string, secret: string) => {
      report({ kind: "waiting", code });
      pollTimer = timers.setTimeout(() => poll(secret), POLL_MS);
    };
    // Jellyfin 10.9 and later start Quick Connect with POST; older servers only accept GET.
    const initiate = (method: "GET" | "POST") =>
      call(method, "/QuickConnect/Initiate", undefined, (status, value) => {
        const result = value as { Code?: unknown; Secret?: unknown } | undefined;
        const code = typeof result?.Code === "number" ? String(result.Code) : result?.Code;
        if (status === 200 && typeof code === "string" && code && typeof result?.Secret === "string") {
          waitFor(code, result.Secret);
          return;
        }
        if (method === "POST" && (status === 404 || status === 405)) {
          initiate("GET");
          return;
        }
        fail(status === 401 ? "disabled" : "unreachable", described("initiate", status));
      });

    report({ kind: "starting" });
    initiate("POST");
    return stop;
  };
};
