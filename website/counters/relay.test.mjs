import assert from "node:assert/strict";
import test from "node:test";
import worker, { relay } from "./relay.ts";

const origin = "https://www.quirl.dev";
const receiver = "https://quirl-counts.niklas-heer.workers.dev";
function event(path, headers = {}, body, host = origin) {
  return new Request(host + path, {
    method: "POST",
    headers: {
      origin,
      "sec-fetch-site": "same-origin",
      "x-site-event": "1",
      cookie: "private=example",
      "x-forwarded-for": "192.0.2.1",
      ...headers,
    },
    body,
    duplex: "half",
  });
}

test("only fixed action names cross the relay and reach the private binding", async () => {
  const recorded = [];
  const actions = [
    "view",
    "edit",
    "run",
    "install",
    "docs",
    "github",
    "video",
  ];
  for (const action of actions) {
    const path = `/_events/${action}`;
    const response = await relay(event(path), (url, init) => {
      assert.deepEqual(url, receiver + path);
      assert.deepEqual(init.headers, { "X-Quirl-Event": "1" });
      assert.equal(init.body, undefined);
      assert.deepEqual(init.redirect, "error");
      return worker.fetch(new Request(url, init), {
        EVENT_LIMIT: {
          limit: async ({ key }) => ({ success: key === action }),
        },
        COUNTERS: { record: async (name) => Boolean(recorded.push(name)) },
      });
    });
    assert.deepEqual(response.status, 204);
  }
  assert.deepEqual(recorded, actions);
});

test("match the public host behind Next.js and check empty streams", async () => {
  let sent = 0;
  const send = async () => {
    sent++;
    return new Response(null, { status: 204 });
  };
  const host = "www.quirl.dev";
  const request = (headers, body) =>
    event("/_events/view", headers, body, "http://localhost:3000");
  const stream = new ReadableStream({
    start(controller) {
      controller.close();
    },
  });
  assert.deepEqual((await relay(request({ host }, stream), send)).status, 204);
  assert.deepEqual(sent, 1);
  for (const invalid of [
    request({ "x-forwarded-host": host }),
    request({ host: "preview.example" }),
    request({ host, origin: "https://quirl.dev" }),
    request({ host }, "text"),
    event("/_events/view", { host: "preview.example" }),
  ]) {
    assert.ok((await relay(invalid, send)).status >= 400);
  }
  assert.deepEqual(sent, 1);
});

test("ignore previews, cross-site requests, opt-outs, bots, unknown names and inputs", async () => {
  let sent = 0;
  const path = "/_events/view";
  for (const request of [
    event(path, { origin: "https://quirl.dev" }),
    event(path, { "sec-fetch-site": "cross-site" }),
    event(path, { "x-site-event": "" }),
    event(path, { dnt: "1" }),
    event(path, { "sec-gpc": "1" }),
    event(path, { "user-agent": "HeadlessChrome" }),
    event(path, {}, "text"),
    event(path, { "content-length": "0" }, "text"),
    event(
      path,
      { origin: "https://preview.example" },
      undefined,
      "https://preview.example",
    ),
    event("/_events/other"),
    event(`${path}?value=private`),
    new Request(origin + path),
  ])
    await relay(request, () => {
      sent++;
    });
  assert.deepEqual(sent, 0);
});

test("the public Worker rejects direct browser calls and enforces the limit", async () => {
  const url = `${receiver}/_events/edit`;
  const headers = { "x-quirl-event": "1" };
  let limited = 0;
  let writes = 0;
  const env = {
    EVENT_LIMIT: { limit: async () => ({ success: ++limited > 1 }) },
    COUNTERS: {
      record: async () => {
        writes++;
        return false;
      },
    },
  };
  for (const request of [
    new Request(url),
    new Request(url, { method: "POST" }),
    new Request(url, { method: "POST", headers: { ...headers, origin } }),
    new Request(url, { method: "POST", headers, body: "text" }),
    new Request(`${url}?query`, { method: "POST", headers }),
  ])
    await worker.fetch(request, env);
  assert.deepEqual(limited, 0);
  const send = () =>
    worker.fetch(new Request(url, { method: "POST", headers }), env);
  assert.deepEqual((await send()).status, 204);
  assert.deepEqual(writes, 0);
  assert.deepEqual((await send()).status, 503);
  assert.deepEqual(writes, 1);
  const failed = await relay(event("/_events/view"), async () => {
    throw Error("offline");
  });
  assert.deepEqual(failed.status, 503);
});
