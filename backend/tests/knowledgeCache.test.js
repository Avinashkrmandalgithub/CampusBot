import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";

import {
  readKnowledge,
  clearKnowledgeCache,
  invalidateAfterWrite,
} from "../src/services/knowledgeCache.js";

beforeEach(() => {
  clearKnowledgeCache();
});

test("Load knowledge from database", async () => {
  const result = await readKnowledge(1, async () => {
    return ["FAQ", "News"];
  });

  assert.deepEqual(result, ["FAQ", "News"]);
});

test("Reuse cached knowledge", async () => {
  let calls = 0;

  const load = async () => {
    calls++;
    return ["BCA fees"];
  };

  await readKnowledge(1, load);
  await readKnowledge(1, load);
  await readKnowledge(1, load);

  assert.equal(calls, 1);
});

test("Prevent duplicate database reads", async () => {
  let calls = 0;

  const load = async () => {
    calls++;

    await new Promise((resolve) => {
      setTimeout(resolve, 30);
    });

    return ["CampusBot"];
  };

  const results = await Promise.all([
    readKnowledge(1, load),
    readKnowledge(1, load),
    readKnowledge(1, load),
  ]);

  assert.equal(calls, 1);
  assert.equal(results.length, 3);
});

test("Reload knowledge after cache invalidation", async () => {
  let calls = 0;

  const load = async () => ++calls;

  await readKnowledge(1, load);

  clearKnowledgeCache();

  await readKnowledge(1, load);

  assert.equal(calls, 2);
});

test("Reload knowledge when date changes", async () => {
  let calls = 0;

  const load = async () => ++calls;

  await readKnowledge(1, load);
  await readKnowledge(2, load);

  assert.equal(calls, 2);
});

test("Do not cache failed database requests", async () => {
  await assert.rejects(
    readKnowledge(1, async () => {
      throw new Error("Database unavailable");
    }),
  );

  const result = await readKnowledge(1, async () => {
    return "Recovered";
  });

  assert.equal(result, "Recovered");
});

test("Successful admin update clears cache", async () => {
  let calls = 0;

  const load = async () => ++calls;

  await readKnowledge(1, load);

  const response = new EventEmitter();

  response.statusCode = 200;

  invalidateAfterWrite({ method: "PUT" }, response, () => {});

  response.emit("finish");

  await readKnowledge(1, load);

  assert.equal(calls, 2);
});

test("Failed admin update preserves cache", async () => {
  let calls = 0;

  const load = async () => ++calls;

  await readKnowledge(1, load);

  const response = new EventEmitter();

  response.statusCode = 401;

  invalidateAfterWrite({ method: "DELETE" }, response, () => {});

  response.emit("finish");

  await readKnowledge(1, load);

  assert.equal(calls, 1);
});

test("GET requests preserve knowledge cache", async () => {
  let calls = 0;

  const load = async () => ++calls;

  await readKnowledge(1, load);

  const response = new EventEmitter();

  response.statusCode = 200;

  invalidateAfterWrite({ method: "GET" }, response, () => {});

  response.emit("finish");

  await readKnowledge(1, load);

  assert.equal(calls, 1);
});
