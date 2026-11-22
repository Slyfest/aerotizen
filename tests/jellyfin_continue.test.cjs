const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadTypeScript } = require("./helpers/load_typescript.cjs");
const { translateEnglish } = require("./helpers/translate_english.cjs");
const { createJellyfinContinueWatchingProvider, normalizeServer, toFeedRecords } = loadTypeScript(
  "launcher/src/platform/tizen/createJellyfinContinueWatchingProvider.ts",
);
const { normalizeContinueItems } = loadTypeScript("launcher/src/services/continueWatching/normalizeItems.ts");

const plain = (value) => JSON.parse(JSON.stringify(value));
const moonfin = { id: "MoonfinApp.moonfin", name: "Moonfin", iconPath: "/icon.png", show: true };
const litefin = { id: "LitefinApp.Litefin", name: "Litefin", iconPath: "/litefin.png", show: true };
const episode = {
  Id: "ep1",
  Type: "Episode",
  Name: "The Long Night",
  SeriesName: "Northern Line",
  SeriesId: "s1",
  SeasonId: "season2",
  ServerId: "srv",
  ParentIndexNumber: 2,
  IndexNumber: 4,
  RunTimeTicks: 30_000_000_000,
  SeriesThumbImageTag: "thumbtag",
  UserData: { PlaybackPositionTicks: 12_000_000_000, LastPlayedDate: "2026-11-18T20:00:00.000Z" },
};
const movie = {
  Id: "m1",
  Type: "Movie",
  Name: "Salt & Stone",
  ServerId: "srv",
  RunTimeTicks: 60_000_000_000,
  BackdropImageTags: ["bd"],
  UserData: { PlaybackPositionTicks: 6_000_000_000, LastPlayedDate: "2026-11-17T20:00:00.000Z" },
};

function harness(values = {}) {
  const requests = [],
    launches = [],
    toasts = [];
  const settings = {
    jellyfinServer: "jellyfin.local:8096/",
    jellyfinDeviceId: "aerotizen-test",
    jellyfinToken: "token123",
    jellyfinUserId: "u1",
    ...values,
  };
  const runtime = {
    homewatch: { watch() {} },
    tizen: {
      application: {
        launchAppControl(control, id) {
          launches.push({ control: plain(control), id });
        },
      },
      ApplicationControl: function (operation, uri, mime, category, data) {
        Object.assign(this, { operation, data });
      },
      ApplicationControlData: function (key, value) {
        Object.assign(this, { key, value });
      },
    },
    translate: translateEnglish,
    toast: (message) => toasts.push(message),
  };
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
    send() {
      this.sent = true;
    }
    abort() {
      this.aborted = true;
      this.onabort?.();
    }
    reply(status, body) {
      this.status = status;
      this.responseText = typeof body === "string" ? body : JSON.stringify(body);
      this.onload();
    }
  }
  const provider = createJellyfinContinueWatchingProvider({
    runtime,
    settings: { getSnapshot: () => settings },
    createRequest: () => new Request(),
  });
  return { provider, requests, launches, toasts, settings };
}

test("server addresses gain a scheme and lose trailing slashes", () => {
  assert.equal(normalizeServer(" jellyfin.local:8096/ "), "http://jellyfin.local:8096");
  assert.equal(normalizeServer("https://media.example.com"), "https://media.example.com");
  assert.equal(normalizeServer(""), "");
});

test("discovers Moonfin as a Jellyfin source and ignores other apps", () => {
  const { provider } = harness();
  assert.deepEqual(plain(provider.discover([{ id: "other", name: "Spotify" }, moonfin])), [
    { id: moonfin.id, name: "Moonfin", icon: "/icon.png", storeIds: ["jellyfin"], status: "Not selected" },
  ]);
  assert.deepEqual(plain(provider.discover([{ id: "other", name: "Spotify" }])), []);
});

test("reads in-progress and next-up items for the signed-in user", () => {
  const { provider, requests } = harness();
  const source = provider.discover([moonfin])[0];
  let result;
  provider.read(source, (error, records) => (result = { error, records }));
  assert.match(requests[0].url, /^http:\/\/jellyfin\.local:8096\/Users\/u1\/Items\/Resume\?/);
  assert.equal(
    requests[0].headers.Authorization,
    'MediaBrowser Client="AeroTizen", Device="Samsung TV", DeviceId="aerotizen-test", Version="1.0", Token="token123"',
  );
  requests[0].reply(200, { Items: [episode, movie] });
  assert.match(requests[1].url, /\/Shows\/NextUp\?UserId=u1&/);
  requests[1].reply(500, "");
  assert.equal(result.error, false);
  assert.equal(result.records.length, 2);
  const items = normalizeContinueItems(source, result.records, Date.parse("2026-11-19T12:00:00Z"));
  assert.equal(items.length, 2);
  const first = items.find((item) => item.key.endsWith(":ep1"));
  assert.equal(first.title, "Northern Line");
  assert.equal(first.season, 2);
  assert.equal(first.episode, 4);
  assert.equal(first.duration, 3000);
  assert.equal(first.playback, 1200);
  assert.equal(first.image, "http://jellyfin.local:8096/Items/s1/Images/Thumb?fillHeight=360&quality=90&tag=thumbtag");
  assert.deepEqual(JSON.parse(first.payload), {
    serverid: "srv",
    id: "ep1",
    type: "episode",
    uid: "u1",
    seasonid: "season2",
    seriesid: "s1",
  });
});

test("fails when signed out, without a server, or when the server refuses", () => {
  for (const values of [{ jellyfinServer: "" }, { jellyfinToken: "" }, { jellyfinUserId: "" }]) {
    const { provider, requests } = harness(values);
    let failed;
    provider.read({ id: moonfin.id }, (error) => (failed = error));
    assert.equal(failed, true);
    assert.equal(requests.length, 0);
  }
  const refused = harness();
  let failed;
  refused.provider.read({ id: moonfin.id }, (error) => (failed = error));
  refused.requests[0].reply(401, "");
  assert.equal(failed, true);
});

test("opens Moonfin with the same launch data as its Smart Hub tiles", () => {
  const { provider, launches } = harness();
  const payload = JSON.stringify({ serverid: "srv", id: "m1", type: "movie" });
  provider.open({ sourceId: moonfin.id, title: "Salt & Stone", payload });
  assert.equal(launches.length, 1);
  assert.equal(launches[0].id, moonfin.id);
  assert.equal(launches[0].control.operation, "http://tizen.org/appcontrol/operation/view");
  const data = launches[0].control.data[0];
  assert.equal(data.key, "PAYLOAD");
  // Moonfin reads JSON.parse(value[0]).values and parses that again.
  assert.deepEqual(JSON.parse(JSON.parse(data.value[0]).values), { serverid: "srv", id: "m1", type: "movie" });
});

test("skips items Moonfin cannot open and keeps zero-progress next episodes", () => {
  const records = toFeedRecords("http://x", [
    { Id: "a", Type: "Audio", Name: "Song" },
    { Id: "b", Type: "Episode", Name: "Next", SeriesName: "Show", ServerId: "srv" },
  ]);
  assert.equal(records.length, 1);
  assert.equal(records[0].playback, 0);
  assert.equal(records[0].content_title, "Show");
});

test("cancelling aborts pending reads", () => {
  const { provider, requests } = harness();
  let failed;
  provider.read({ id: moonfin.id }, (error) => (failed = error));
  provider.cancel();
  assert.equal(requests[0].aborted, true);
  assert.equal(failed, true);
});

test("discovers Litefin too", () => {
  const { provider } = harness();
  assert.deepEqual(plain(provider.discover([litefin, { id: "other", name: "Spotify" }])), [
    { id: litefin.id, name: "Litefin", icon: "/litefin.png", storeIds: ["jellyfin"], status: "Not selected" },
  ]);
});

test("adds the owning profile to the launch data, which Litefin uses", () => {
  const [record] = toFeedRecords(
    "http://x",
    [{ Id: "e1", Type: "Episode", SeriesName: "Show", ServerId: "srv", SeasonId: "s1", SeriesId: "show1" }],
    "user-7",
  );
  // Litefin reads id, type, seriesid and uid; Moonfin reads serverid, seasonid and the rest.
  assert.deepEqual(JSON.parse(record.payload), {
    serverid: "srv",
    id: "e1",
    type: "episode",
    uid: "user-7",
    seasonid: "s1",
    seriesid: "show1",
  });
});
