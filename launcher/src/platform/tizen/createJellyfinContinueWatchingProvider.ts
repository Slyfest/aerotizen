import type { AppRecord } from "../../contracts/apps";
import type { ContinueWatchingProvider } from "../../contracts/continueWatching";
import type { ContinueSource } from "../../contracts/launcher";
import type { SettingsStore } from "../../contracts/preferences";
import { shortAppName } from "../../shared/apps/appNames";

import { authorization } from "./createJellyfinQuickConnect";
import type { LauncherRuntime } from "./launcherRuntime";

// Continue Watching for Jellyfin TV clients (Litefin, Moonfin), read straight from the user's Jellyfin server.
//
// Both publish their progress to Samsung's Smart Hub preview, which AeroTizen cannot read, so
// this provider asks Jellyfin for in-progress and next-up items itself. Cards open the client with
// the PAYLOAD launch data its own Smart Hub tiles use, so it jumps straight to the item. Both read
// the same wrapper; each ignores the fields only the other one uses.

export const JELLYFIN_STORE_ID = "jellyfin";
const CLIENT_NAME = /moonfin|litefin/i;
const TIMEOUT_MS = 8_000;
const MAX_RESPONSE_CHARACTERS = 4_000_000;
const RESUME_LIMIT = 12;
const NEXT_UP_LIMIT = 8;
const TICKS_PER_SECOND = 10_000_000;
const IMAGE_HEIGHT = 360;
const FIELDS = "UserData,ParentId,SeriesId,SeasonId,ImageTags,BackdropImageTags,RunTimeTicks";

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

interface Dependencies {
  createRequest(): JsonRequest;
  runtime: Pick<LauncherRuntime, "homewatch" | "tizen" | "toast" | "translate">;
  settings: Pick<SettingsStore, "getSnapshot">;
}

interface JellyfinItem {
  BackdropImageTags?: string[];
  Id?: string;
  ImageTags?: Record<string, string>;
  IndexNumber?: number;
  Name?: string;
  ParentBackdropImageTags?: string[];
  ParentBackdropItemId?: string;
  ParentIndexNumber?: number;
  ParentThumbImageTag?: string;
  ParentThumbItemId?: string;
  RunTimeTicks?: number;
  SeasonId?: string;
  SeriesId?: string;
  SeriesName?: string;
  SeriesThumbImageTag?: string;
  ServerId?: string;
  Type?: string;
  UserData?: { LastPlayedDate?: string; PlaybackPositionTicks?: number };
}

const cancelled = (error: unknown) =>
  !!error && typeof error === "object" && "cancelled" in error && error.cancelled === true;

/** "jellyfin.local:8096" or "http://…/" → "http://jellyfin.local:8096" */
export const normalizeServer = (value: string) => {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : "http://" + trimmed;
};

const image = (server: string, itemId: string | undefined, type: string, tag: string | undefined) =>
  itemId && tag
    ? server +
      "/Items/" +
      encodeURIComponent(itemId) +
      "/Images/" +
      type +
      "?fillHeight=" +
      IMAGE_HEIGHT +
      "&quality=90&tag=" +
      encodeURIComponent(tag)
    : "";

// Landscape artwork first, like the clients' own tiles: thumb, then backdrop, then the poster.
export const itemImage = (server: string, item: JellyfinItem) =>
  image(server, item.Id, "Thumb", item.ImageTags?.Thumb) ||
  image(server, item.SeriesId, "Thumb", item.SeriesThumbImageTag) ||
  image(server, item.ParentThumbItemId, "Thumb", item.ParentThumbImageTag) ||
  image(server, item.Id, "Backdrop", item.BackdropImageTags?.[0]) ||
  image(server, item.ParentBackdropItemId, "Backdrop", item.ParentBackdropImageTags?.[0]) ||
  image(server, item.Id, "Primary", item.ImageTags?.Primary);

/** Jellyfin items in the record shape the Continue Watching feed already understands. */
export const toFeedRecords = (server: string, items: readonly JellyfinItem[], userId = "") =>
  items
    .filter((item) => item.Id && (item.Type === "Episode" || item.Type === "Movie"))
    .map((item) => {
      const episode = item.Type === "Episode";
      // The same launch data the clients' Smart Hub tiles carry. Moonfin uses serverid and seasonid;
      // Litefin uses uid (the profile that owns the item) and resolves a series to its next episode.
      const action: Record<string, string> = {
        serverid: item.ServerId || "",
        id: item.Id || "",
        type: episode ? "episode" : "movie",
      };
      if (userId) {
        action.uid = userId;
      }
      if (episode) {
        action.seasonid = item.SeasonId || "";
        action.seriesid = item.SeriesId || "";
      }
      const played = item.UserData?.LastPlayedDate ? Date.parse(item.UserData.LastPlayedDate) : NaN;
      return {
        app_id: JELLYFIN_STORE_ID,
        content_id: item.Id,
        content_title: (episode && item.SeriesName) || item.Name || "",
        season: episode ? item.ParentIndexNumber || 0 : 0,
        episode: episode ? item.IndexNumber || 0 : 0,
        duration: (item.RunTimeTicks || 0) / TICKS_PER_SECOND,
        playback: (item.UserData?.PlaybackPositionTicks || 0) / TICKS_PER_SECOND,
        timestamp: Number.isFinite(played) ? played / 1000 : 0,
        image_url: itemImage(server, item),
        payload: JSON.stringify(action),
      };
    });

export const createJellyfinContinueWatchingProvider = ({
  createRequest,
  runtime,
  settings,
}: Dependencies): ContinueWatchingProvider => {
  const requests = new Map<JsonRequest, () => void>();
  let disposed = false;

  const config = () => {
    const snapshot = settings.getSnapshot();
    return {
      server: normalizeServer(snapshot.jellyfinServer || ""),
      token: snapshot.jellyfinToken || "",
      userId: snapshot.jellyfinUserId || "",
      deviceId: snapshot.jellyfinDeviceId || "",
    };
  };

  const cancel = () => {
    const pending = [...requests];
    requests.clear();
    pending.forEach(([request, finish]) => {
      finish();
      try {
        request.abort();
      } catch {
        /* Other pending reads must still be cancelled. */
      }
    });
  };

  const getJson = (url: string, auth: string, done: (error: boolean, value?: unknown) => void) => {
    let request: JsonRequest;
    try {
      request = createRequest();
    } catch {
      done(true);
      return;
    }
    let settled = false;
    const finish = (error: boolean, value?: unknown) => {
      if (settled) {
        return;
      }
      settled = true;
      requests.delete(request);
      done(error, value);
    };
    requests.set(request, () => finish(true));
    request.onload = () => {
      try {
        if (request.status !== 200 || request.responseText.length > MAX_RESPONSE_CHARACTERS) {
          finish(true);
          return;
        }
        finish(false, JSON.parse(request.responseText) as unknown);
      } catch {
        finish(true);
      }
    };
    request.onerror = request.ontimeout = request.onabort = () => finish(true);
    try {
      request.open("GET", url, true);
      request.timeout = TIMEOUT_MS;
      request.setRequestHeader("Authorization", auth);
      request.send();
    } catch {
      finish(true);
    }
  };

  const items = (value: unknown): JellyfinItem[] => {
    const list = value && typeof value === "object" ? (value as { Items?: unknown }).Items : undefined;
    return Array.isArray(list) ? (list as JellyfinItem[]) : [];
  };

  return {
    discover(inventory: readonly AppRecord[]): readonly ContinueSource[] {
      if (disposed) {
        return [];
      }
      const app = inventory.find((entry) => entry.show !== false && CLIENT_NAME.test(entry.name || ""));
      if (!app) {
        return [];
      }
      return [
        {
          id: app.id,
          name: shortAppName(app.name || ""),
          icon: app.iconPath || "",
          storeIds: [JELLYFIN_STORE_ID],
          status: "Not selected",
        },
      ];
    },
    read(_source, done) {
      const { server, token, userId, deviceId } = config();
      if (disposed || !server || !token || !userId) {
        done(true);
        return;
      }
      const auth = authorization(deviceId || "aerotizen", token);
      const id = encodeURIComponent(userId);
      const resumeUrl =
        server +
        "/Users/" +
        id +
        "/Items/Resume?MediaTypes=Video&EnableUserData=true&Limit=" +
        RESUME_LIMIT +
        "&Fields=" +
        FIELDS;
      const nextUpUrl =
        server + "/Shows/NextUp?UserId=" + id + "&EnableUserData=true&Limit=" + NEXT_UP_LIMIT + "&Fields=" + FIELDS;
      getJson(resumeUrl, auth, (resumeError, resume) => {
        if (resumeError || disposed) {
          done(true);
          return;
        }
        // Next Up is a bonus: if it fails, show what is in progress.
        getJson(nextUpUrl, auth, (nextError, nextUp) => {
          const all = [...items(resume), ...(nextError ? [] : items(nextUp))];
          done(false, toFeedRecords(server, all, userId));
        });
      });
    },
    cancel,
    open(item) {
      if (disposed) {
        return;
      }
      const failed = (error?: unknown) => {
        if (!disposed && !cancelled(error)) {
          runtime.toast(runtime.translate("apps.openFailed", { name: item.title }));
        }
      };
      try {
        const tizen = runtime.tizen;
        if (!tizen?.ApplicationControl || !tizen.ApplicationControlData || !tizen.application) {
          failed();
          return;
        }
        const data = [new tizen.ApplicationControlData("PAYLOAD", [JSON.stringify({ values: item.payload })])];
        const control = new tizen.ApplicationControl(
          "http://tizen.org/appcontrol/operation/view",
          null,
          null,
          null,
          data,
        );
        let launched = false;
        const launch = () => {
          if (disposed || launched) {
            return;
          }
          launched = true;
          try {
            tizen.application?.launchAppControl(control, item.sourceId, null, failed);
          } catch {
            failed();
          }
        };
        if (runtime.homewatch.prepareAppLaunch) {
          runtime.homewatch.prepareAppLaunch(item.sourceId, launch, failed);
        } else {
          runtime.homewatch.watch(item.sourceId);
          launch();
        }
      } catch {
        failed();
      }
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      cancel();
    },
  };
};
