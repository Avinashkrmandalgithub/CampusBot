let snapshot;

const CACHE_TTL = 30 * 1000;

export const readKnowledge = (day, load) => {
  const now = Date.now();

  if (snapshot?.day === day && snapshot.expires > now) {
    if (process.env.CACHE_DEBUG === "true") {
      console.log("Knowledge cache: HIT");
    }

    return snapshot.task;
  }

  if (process.env.CACHE_DEBUG === "true") {
    console.log("Knowledge cache: MISS");
  }

  const entry = {
    day,
    expires: now + CACHE_TTL,
  };

  entry.task = Promise.resolve()
    .then(load)
    .catch((error) => {
      if (snapshot === entry) {
        snapshot = undefined;
      }

      throw error;
    });

  snapshot = entry;

  return entry.task;
};

export const clearKnowledgeCache = () => {
  snapshot = undefined;

  if (process.env.CACHE_DEBUG === "true") {
    console.log("Knowledge cache: INVALIDATED");
  }
};

export const invalidateAfterWrite = (req, res, next) => {
  const writeMethods = ["POST", "PUT", "PATCH", "DELETE"];

  if (writeMethods.includes(req.method)) {
    res.once("finish", () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        clearKnowledgeCache();
      }
    });
  }

  next();
};
