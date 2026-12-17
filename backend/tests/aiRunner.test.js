import test from "node:test";
import assert from "node:assert/strict";

import { createRunner } from "../src/services/aiRunner.js";

test("Generate AI response successfully", async () => {
  const generate = createRunner(async () => ({
    text: "Binary search explanation",
  }));

  const result = await generate("Explain binary search");

  assert.equal(result, "Binary search explanation");
});

test("Reuse cached AI response", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    return {
      text: "Cached response",
    };
  });

  await generate("Explain AI");
  await generate("Explain AI");
  await generate("Explain AI");

  assert.equal(calls, 1);
});

test("Prevent duplicate concurrent requests", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });

    return {
      text: "Shared response",
    };
  });

  const results = await Promise.all([
    generate("Explain DSA"),
    generate("Explain DSA"),
    generate("Explain DSA"),
  ]);

  assert.equal(calls, 1);

  assert.deepEqual(results, [
    "Shared response",
    "Shared response",
    "Shared response",
  ]);
});

test("Retry temporary Gemini failure", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    if (calls === 1) {
      const error = new Error("Service unavailable");
      error.status = 503;

      throw error;
    }

    return {
      text: "Recovered successfully",
    };
  });

  const result = await generate("Explain OS");

  assert.equal(calls, 2);
  assert.equal(result, "Recovered successfully");
});

test("Do not retry authentication errors", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    const error = new Error("Unauthorized");
    error.status = 401;

    throw error;
  });

  const result = await generate("Explain DBMS");

  assert.equal(result, null);
  assert.equal(calls, 1);
});

test("Handle API rate limit", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    const error = new Error("Rate limit exceeded");
    error.status = 429;

    throw error;
  });

  const result = await generate("Explain networking");

  assert.equal(result, null);
  assert.equal(calls, 1);
});

test("Handle AI timeout", async () => {
  const generate = createRunner(() => new Promise(() => {}), 50);

  const result = await generate("Slow question");

  assert.equal(result, null);
});

test("Do not cache failed responses", async () => {
  let calls = 0;

  const generate = createRunner(async () => {
    calls++;

    return {
      text: "",
    };
  });

  await generate("Empty response");
  await generate("Empty response");

  assert.equal(calls, 2);
});

test("Separate different AI prompts", async () => {
  let calls = 0;

  const generate = createRunner(async (prompt) => {
    calls++;

    return {
      text: prompt,
    };
  });

  await generate("Question A");
  await generate("Question B");

  assert.equal(calls, 2);
});

test("Reject truncated AI responses", async () => {
  const generate = createRunner(async () => ({
    text: "Incomplete response",
    candidates: [
      {
        finishReason: "MAX_TOKENS",
      },
    ],
  }));

  const result = await generate("Long explanation");

  assert.equal(result, null);
});
