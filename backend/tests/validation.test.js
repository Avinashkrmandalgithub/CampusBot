import test from "node:test";
import assert from "node:assert/strict";

import { validateChat } from "../src/middleware/validateChat.middleware.js";

const validate = (body) => {
  const req = { body };

  let status = 200;
  let response = null;
  let accepted = false;

  const res = {
    status(code) {
      status = code;
      return this;
    },

    json(data) {
      response = data;
      return this;
    },
  };

  validateChat(req, res, () => {
    accepted = true;
  });

  return {
    status,
    response,
    accepted,
    body: req.body,
  };
};

test("Accept valid chat message", () => {
  const result = validate({
    message: "BCA fees",
  });

  assert.equal(result.accepted, true);
});

test("Reject empty message", () => {
  const result = validate({
    message: "",
  });

  assert.equal(result.status, 400);
});

test("Reject whitespace message", () => {
  const result = validate({
    message: "     ",
  });

  assert.equal(result.status, 400);
});

test("Reject numeric message", () => {
  const result = validate({
    message: 123,
  });

  assert.equal(result.status, 400);
});

test("Reject object message", () => {
  const result = validate({
    message: { text: "hello" },
  });

  assert.equal(result.status, 400);
});

test("Reject oversized message", () => {
  const result = validate({
    message: "a".repeat(1501),
  });

  assert.equal(result.status, 400);
});

test("Accept maximum message length", () => {
  const result = validate({
    message: "a".repeat(1500),
  });

  assert.equal(result.accepted, true);
});

test("Reject invalid conversation ID", () => {
  const result = validate({
    message: "Hello",
    conversationId: "invalid-id",
  });

  assert.equal(result.status, 400);
});

test("Accept valid conversation ID", () => {
  const result = validate({
    message: "Hello",
    conversationId: "507f1f77bcf86cd799439011",
  });

  assert.equal(result.accepted, true);
});

test("Trim unnecessary whitespace", () => {
  const result = validate({
    message: "   BCA fees   ",
  });

  assert.equal(result.body.message, "BCA fees");
});

test("Reject missing request body", () => {
  const result = validate(undefined);

  assert.equal(result.status, 400);
});
