import test from "node:test";
import assert from "node:assert/strict";

import {
  resolveContext,
  extractCourse,
  extractSemester,
  detectLanguage,
} from "../src/services/context.service.js";

import { tokenize, scoreMatch } from "../src/utils/scoring.js";

test("Normalize BCA Hinglish fee query", () => {
  assert.deepEqual(tokenize("BCA ki fees kitni hai"), ["bca", "fee"]);
});

test("Normalize MCA Hinglish fee query", () => {
  assert.deepEqual(tokenize("MCA ka fees kitna hai"), ["mca", "fee"]);
});

test("Preserve AI ML specialization", () => {
  assert.deepEqual(tokenize("BCA AI ML ki fees kitni hai"), [
    "bca",
    "ai",
    "ml",
    "fee",
  ]);
});

test("Match Hinglish BCA fee question", () => {
  const score = scoreMatch({
    query: "BCA ki fees kitni hai",
    title: "BCA fees",
  });

  assert.equal(score, 1);
});

test("Match Hinglish MCA fee question", () => {
  const score = scoreMatch({
    query: "MCA ka fees kitna hai",
    title: "MCA fees",
  });

  assert.equal(score, 1);
});

test("Prevent incorrect course fee answer", () => {
  const score = scoreMatch({
    query: "BCA fees",
    title: "MCA fees",
  });

  assert.equal(score, 0);
});

test("Prevent incorrect semester fee answer", () => {
  const score = scoreMatch({
    query: "BCA semester 9 fees",
    title: "BCA fees",
  });

  assert.equal(score, 0);
});

test("Extract course", () => {
  assert.equal(extractCourse("BCA fees"), "BCA");
});

test("Extract semester", () => {
  assert.equal(extractSemester("BCA semester 5"), 5);
});

test("Detect Hinglish language", () => {
  assert.equal(detectLanguage("BCA ki fees kitni hai"), "hinglish");
});

test("Remember previous course", () => {
  const first = resolveContext("BCA fees");

  const second = resolveContext("Aur duration?", first.context);

  assert.equal(second.resolvedQuery.toLowerCase(), "bca duration");
  assert.equal(second.contextUsed, true);
});

test("Switch course while preserving topic", () => {
  const first = resolveContext("BCA duration");

  const second = resolveContext("Aur MCA ka?", first.context);

  assert.equal(second.resolvedQuery.toLowerCase(), "mca duration");
  assert.equal(second.context.course, "MCA");
});

test("Resolve pronoun-based follow-up", () => {
  const first = resolveContext("MCA duration");

  const second = resolveContext("Uski eligibility?", first.context);

  assert.equal(second.resolvedQuery.toLowerCase(), "mca eligibility");
});

test("Do not attach previous course to hostel fees", () => {
  const first = resolveContext("BCA fees");

  const second = resolveContext("Hostel fees", first.context);

  assert.equal(second.resolvedQuery.toLowerCase(), "hostel fees");
  assert.equal(second.contextUsed, false);
});

test("Reset conversation context", () => {
  const first = resolveContext("BCA semester 5");

  const second = resolveContext("reset context", first.context);

  assert.equal(second.reset, true);
  assert.equal(second.context.course, null);
  assert.equal(second.context.semester, null);
});
