import "dotenv/config";

const BASE_URL = process.env.TEST_API_URL || "http://localhost:5000/api";

const tests = [
  {
    question: "BCA fees",
    expected: "BCA fees",
  },
  {
    question: "BCA ki fees kitni hai",
    expected: "BCA fees",
  },
  {
    question: "BCA fees batao",
    expected: "BCA fees",
  },
  {
    question: "How much is BCA fees?",
    expected: "BCA fees",
  },
  {
    question: "BCA duration",
    expected: "BCA duration",
  },
  {
    question: "What is the duration of BCA?",
    expected: "BCA duration",
  },
  {
    question: "BCA eligibility",
    expected: "BCA eligibility",
  },
  {
    question: "BCA admission procedure",
    expected: "BCA admission procedure",
  },
  {
    question: "BCA AI ML fees",
    expected: "BCA AI ML fees",
  },
  {
    question: "BCA AI ML eligibility",
    expected: "BCA AI ML eligibility",
  },
  {
    question: "MCA fees",
    expected: "MCA fees",
  },
  {
    question: "MCA ka fees kitna hai",
    expected: "MCA fees",
  },
  {
    question: "MCA fees batao",
    expected: "MCA fees",
  },
  {
    question: "MCA duration",
    expected: "MCA duration",
  },
  {
    question: "MCA eligibility",
    expected: "MCA eligibility",
  },
  {
    question: "Hostel fees",
    expected: "Hostel fees",
  },
  {
    question: "Hostel payment procedure",
    expected: "Hostel payment procedure",
  },
  {
    question: "Library timings",
    expected: "Library timings",
  },
  {
    question: "Digital library",
    expected: "Digital library",
  },
  {
    question: "Departmental library timings",
    expected: "Departmental library timings",
  },
  {
    question: "Placement information",
    expected: "Placement information",
  },
  {
    question: "Sports scholarship",
    expected: "Sports scholarship",
  },
  {
    question: "Libary timings",
    expected: "Library timings",
  },
  {
    question: "Placemnt information",
    expected: "Placement information",
  },
  {
    question: "Hello",
    source: "greeting",
  },
  {
    question: "BCA semester 9 examination timetable",
    safeFallback: true,
  },
  {
    question: "MCA semester 12 exam schedule",
    safeFallback: true,
  },
];

const results = [];

const normalize = (text = "") =>
  String(text || "")
    .trim()
    .toLowerCase();

for (const test of tests) {
  const start = performance.now();

  try {
    const response = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: test.question,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    let passed = false;

    if (test.safeFallback) {
      passed =
        data.resolved === false &&
        ["unresolved", "clarification"].includes(data.source);
    } else if (test.source) {
      passed = data.resolved === true && data.source === test.source;
    } else {
      passed =
        data.resolved === true &&
        normalize(data.title) === normalize(test.expected);
    }

    results.push({
      question: test.question,
      expected: test.expected || test.source || "Safe fallback",
      actual: data.title || data.source,
      source: data.source,
      score: data.confidence,
      ms: Math.round(performance.now() - start),
      passed,
    });
  } catch (error) {
    results.push({
      question: test.question,
      expected: test.expected || test.source || "Safe fallback",
      actual: error.message,
      source: "error",
      score: 0,
      ms: Math.round(performance.now() - start),
      passed: false,
    });
  }
}

const total = results.length;

const passed = results.filter((item) => item.passed).length;

const failed = total - passed;

const accuracy = ((passed / total) * 100).toFixed(2);

const times = results.map((item) => item.ms).sort((a, b) => a - b);

const average = Math.round(times.reduce((sum, time) => sum + time, 0) / total);

const percentile = (value) => times[Math.ceil((value / 100) * total) - 1];

console.table(results);

console.log("\n========== CAMPUSBOT EVALUATION ==========\n");

console.table({
  totalTests: total,
  passed,
  failed,
  testPassRate: `${accuracy}%`,
  averageResponseTime: `${average} ms`,
  fastestResponse: `${times[0]} ms`,
  slowestResponse: `${times.at(-1)} ms`,
  p50Latency: `${percentile(50)} ms`,
  p95Latency: `${percentile(95)} ms`,
});

if (failed > 0) {
  console.log("\nFailed test cases:\n");

  console.table(results.filter((item) => !item.passed));

  process.exitCode = 1;
}
