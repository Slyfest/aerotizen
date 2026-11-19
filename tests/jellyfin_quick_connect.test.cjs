const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadTypeScript } = require("./helpers/load_typescript.cjs");
const { createJellyfinQuickConnect, newDeviceId } = loadTypeScript(
  "launcher/src/platform/tizen/createJellyfinQuickConnect.ts",
);

function harness() {
  const requests = [];
  const timers = [];
  let clock = 0;
  class Request {
    constructor() {
      this.headers = {};
      requests.push(this);
    }
    open(method, url) {
      Object.assign(this, { method, url });
    }
    setRequestHeader(key, value) {
      this.headers[key] = value;
    }
    send(body) {
      this.body = body;
    }
    abort() {
      this.aborted = true;
      this.onabort?.();
    }
    reply(status, body) {
      this.status = status;
      this.responseText = body === undefined ? "" : JSON.stringify(body);
      this.onload();
    }
  }
  const start = createJellyfinQuickConnect({
    createRequest: () => new Request(),
    now: () => clock,
    timers: {
      setTimeout(fn) {
        timers.push(fn);
        return timers.length;
      },
      clearTimeout(id) {
        if (id) timers[id - 1] = null;
      },
    },
  });
  const tick = (ms = 3000) => {
    clock += ms;
    const pending = timers.splice(0);
    pending.forEach((fn) => fn && fn());
  };
  return { start, requests, tick };
}

test("shows a code, waits for approval and signs in", () => {
  const { start, requests, tick } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  assert.deepEqual(states.at(-1), { kind: "starting" });
  assert.equal(requests[0].method, "POST");
  assert.equal(requests[0].url, "http://jf:8096/QuickConnect/Initiate");
  assert.match(requests[0].headers.Authorization, /DeviceId="dev1"/);
  requests[0].reply(200, { Code: "123456", Secret: "s3cret" });
  assert.deepEqual(states.at(-1), { kind: "waiting", code: "123456" });
  tick();
  assert.equal(requests[1].url, "http://jf:8096/QuickConnect/Connect?Secret=s3cret");
  requests[1].reply(200, { Authenticated: false });
  tick();
  requests[2].reply(200, { Authenticated: true });
  assert.equal(requests[3].method, "POST");
  assert.equal(requests[3].url, "http://jf:8096/Users/AuthenticateWithQuickConnect");
  assert.deepEqual(JSON.parse(requests[3].body), { Secret: "s3cret" });
  requests[3].reply(200, { AccessToken: "tok", User: { Id: "u1", Name: "Timur" } });
  assert.deepEqual(states.at(-1), { kind: "signedIn", token: "tok", userId: "u1", userName: "Timur" });
});

test("reports a server with Quick Connect switched off", () => {
  const { start, requests } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].reply(401);
  assert.deepEqual(states.at(-1), { kind: "failed", reason: "disabled", detail: "Initiate: HTTP 401" });
});

test("reports an unreachable server", () => {
  const { start, requests } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].onerror();
  assert.deepEqual(states.at(-1), { kind: "failed", reason: "unreachable", detail: "Initiate: no response" });
});

test("gives up after five minutes without approval", () => {
  const { start, requests, tick } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].reply(200, { Code: "123456", Secret: "s" });
  for (let i = 1; i < 200 && states.at(-1).kind === "waiting"; i++) {
    tick(10_000);
    requests.at(-1).status === undefined && requests.at(-1).reply(200, { Authenticated: false });
  }
  assert.deepEqual(states.at(-1), {
    kind: "failed",
    reason: "expired",
    detail: "Connect: no approval after 5 minutes",
  });
});

test("stopping cancels the request and stays silent", () => {
  const { start, requests } = harness();
  const states = [];
  const stop = start("http://jf:8096", "dev1", (state) => states.push(state));
  stop();
  assert.equal(requests[0].aborted, true);
  assert.equal(states.length, 1);
});

test("device IDs are stable in shape", () => {
  assert.match(newDeviceId(), /^aerotizen-[0-9a-f]{16}$/);
});

test("falls back to GET on servers that predate POST Initiate", () => {
  const { start, requests } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].reply(405);
  assert.equal(requests[1].method, "GET");
  assert.equal(requests[1].url, "http://jf:8096/QuickConnect/Initiate");
  requests[1].reply(200, { Code: 654321, Secret: "s" });
  assert.deepEqual(states.at(-1), { kind: "waiting", code: "654321" });
});

test("tells a refused sign-in apart from an expired code", () => {
  const { start, requests, tick } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].reply(200, { Code: "123456", Secret: "s" });
  tick();
  requests[1].reply(200, { Authenticated: true });
  requests[2].reply(400);
  assert.deepEqual(states.at(-1), { kind: "failed", reason: "rejected", detail: "Sign-in: HTTP 400" });
});

test("reports a code the server forgot", () => {
  const { start, requests, tick } = harness();
  const states = [];
  start("http://jf:8096", "dev1", (state) => states.push(state));
  requests[0].reply(200, { Code: "123456", Secret: "s" });
  tick();
  requests[1].reply(404);
  assert.deepEqual(states.at(-1), { kind: "failed", reason: "expired", detail: "Connect: HTTP 404" });
});
