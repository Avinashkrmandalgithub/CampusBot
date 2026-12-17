import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

export function createRunner(generate, budget = 12000) {
  const cache = new Map();
  const pending = new Map();

  const CACHE_TTL = 5 * 60 * 1000;
  const MAX_CACHE_SIZE = 100;

  async function run(prompt) {
    const start = Date.now();

    const controller = new AbortController();

    const timer = setTimeout(() => {
      controller.abort();
    }, budget);

    const deadline = new Promise((_, reject) => {
      controller.signal.addEventListener(
        "abort",
        () => reject(new Error("timeout")),
        { once: true },
      );
    });

    try {
      for (let attempt = 1; attempt <= 2; attempt++) {
        const remaining = budget - (Date.now() - start);

        if (remaining <= 0 || controller.signal.aborted) {
          return null;
        }

        try {
          const response = await Promise.race([
            generate(prompt, controller.signal, remaining),
            deadline,
          ]);

          const finish = response.candidates?.[0]?.finishReason;

          console.info("Gemini response", {
            attempt,
            ms: Date.now() - start,
            finish,
            tokens: response.usageMetadata?.totalTokenCount ?? null,
          });

          if (finish && finish !== "STOP") {
            return null;
          }

          return response.text?.trim() || null;
        } catch (error) {
          const status = Number(error?.status ?? error?.code);

          const remainingTime = budget - (Date.now() - start);

          console.warn("Gemini request failed", {
            attempt,
            ms: Date.now() - start,
            status: controller.signal.aborted ? "timeout" : status || "unknown",
          });

          if (
            attempt === 2 ||
            remainingTime < 2000 ||
            controller.signal.aborted ||
            ![500, 502, 503, 504].includes(status)
          ) {
            return null;
          }

          await wait(300);
        }
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return async (prompt) => {
    const key = createHash("sha256").update(prompt).digest("hex");

    const hit = cache.get(key);

    if (hit && hit.expires > Date.now()) {
      console.info("Gemini cache hit");

      return hit.text;
    }

    cache.delete(key);

    if (pending.has(key)) {
      console.info("Gemini duplicate request reused");

      return pending.get(key);
    }

    const task = run(prompt);

    pending.set(key, task);

    try {
      const text = await task;

      if (text) {
        if (cache.size >= MAX_CACHE_SIZE) {
          cache.delete(cache.keys().next().value);
        }

        cache.set(key, {
          text,
          expires: Date.now() + CACHE_TTL,
        });
      }

      return text;
    } finally {
      pending.delete(key);
    }
  };
}
