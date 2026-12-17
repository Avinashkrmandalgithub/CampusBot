import "dotenv/config";
import mongoose from "mongoose";
import { createHash } from "node:crypto";

import UniversityInfo from "../src/models/UniversityInfo.model.js";

const SOURCES = {
  computer:
    "https://www.brainwareuniversity.ac.in/degree-programmes/bca-mca-combo.php",

  hostel: "https://www.brainwareuniversity.ac.in/course-fees/hostel-fees.php",

  library:
    "https://www.brainwareuniversity.ac.in/library-info/library-hours.php",

  rulebook:
    "https://www.brainwareuniversity.ac.in/pdfs/student-rule-book-2025-26.pdf",
};

const entries = [
  {
    section: "Fees",
    title: "BCA fees",
    content: `Brainware University's 2027 admission page lists the following programme fees.

• BCA Honours – ₹4,92,600
• BCA AI & Machine Learning Honours – ₹5,10,600

Fees may vary by admission batch. Existing students should check their individual fee schedule.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Courses",
    title: "BCA duration",
    content: `The BCA Honours programme listed for 2027 admission has a duration of 4 years.

The BCA Artificial Intelligence and Machine Learning Honours programme also has a duration of 4 years.

Students enrolled under earlier academic regulations should consult their batch-specific curriculum.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Admissions",
    title: "BCA eligibility",
    content: `For 2027 admission, BCA Honours requires at least 50% in the qualifying 10+2 examination from any discipline.

The university lists a 5% relaxation for reserved category applicants.

The AI and Machine Learning specialisation has separate eligibility requirements.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Admissions",
    title: "BCA admission procedure",
    content: `To apply for BCA at Brainware University:

1. Open the official computer applications admission page.
2. Complete the enquiry form.
3. Select the desired programme.
4. Enter your location and contact details.
5. Wait for an admission counsellor to contact you.

Confirm eligibility and required documents with the admission department.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Fees",
    title: "BCA AI ML fees",
    content: `For 2027 admission, Brainware University lists ₹5,10,600 as the programme fee for BCA Artificial Intelligence and Machine Learning Honours.

Confirm the applicable fee schedule for your admission batch.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Admissions",
    title: "BCA AI ML eligibility",
    content: `The 2027 admission eligibility for BCA Artificial Intelligence and Machine Learning Honours is at least 55% in 10+2 from any discipline.

A 5% relaxation is listed for reserved category applicants.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Fees",
    title: "MCA fees",
    content: `Brainware University's 2027 computer applications admission page lists ₹3,19,800 for the MCA programme.

Confirm batch-specific fees and payment instalments with the admission department.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Courses",
    title: "MCA duration",
    content: `The Master of Computer Applications programme listed on Brainware University's 2027 admissions page has a duration of 2 years.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Admissions",
    title: "MCA eligibility",
    content: `For 2027 admission, MCA applicants require at least 50% in graduation and a passing grade in Mathematics during 10+2 or graduation.

The university lists a 5% relaxation for reserved category applicants.`,
    sourceUrl: SOURCES.computer,
  },

  {
    section: "Hostel",
    title: "Hostel fees",
    content: `Proposed hostel charges for 2026–27 include accommodation and food.

For non-nursing students:

• Four-sharing room – ₹10,000 per month
• Two-sharing room – ₹12,000 per month, girls only
• Single room – ₹15,000 per month, girls only

Additional charges:

• Refundable caution deposit – ₹10,000
• Non-refundable joining fee – ₹10,000

Payment is required three months in advance. Rates may change.`,
    sourceUrl: SOURCES.hostel,
  },

  {
    section: "Hostel",
    title: "Nursing hostel fees",
    content: `For nursing students, the proposed 2026–27 hostel charges are ₹10,000 per month for four-sharing accommodation with food.

Additional charges include a ₹10,000 refundable caution deposit and a ₹10,000 non-refundable joining fee.

Rates are subject to revision.`,
    sourceUrl: SOURCES.hostel,
  },

  {
    section: "Hostel",
    title: "Hostel payment procedure",
    content: `The proposed 2026–27 hostel payment schedule requires payment for three months in advance.

Students should confirm room availability, applicable charges and payment instructions with hostel administration.`,
    sourceUrl: SOURCES.hostel,
  },

  {
    section: "Library",
    title: "Departmental library timings",
    content: `Departmental library hours at Brainware University:

• Pharmaceutical Technology – 9:00 AM to 6:30 PM
• School of Law – 9:00 AM to 6:30 PM
• Nursing – 9:00 AM to 6:30 PM
• Allied Health Sciences – 8:00 AM to 7:30 PM

Check university notifications for schedule changes.`,
    sourceUrl: SOURCES.library,
  },

  {
    section: "Library",
    title: "Digital library",
    content: `Most online library resources at Brainware University are accessible throughout the day and night.

Individual resources may have separate access requirements.`,
    sourceUrl: SOURCES.library,
  },

  {
    section: "Placements",
    title: "Placement information",
    content: `Brainware University has a Campus to Corporate Cell that supports eligible students with career opportunities, internships and applicable professional practice.

Students must follow the placement guidelines issued by the university.

Refer to the current placement department for batch-specific statistics and recruitment schedules.`,
    sourceUrl: SOURCES.rulebook,
  },

  {
    section: "Scholarships",
    title: "Brainware Vidyalankar scholarship",
    content: `The 2025–26 student rulebook describes the Brainware Vidyalankar academic scholarship as a merit-based tuition fee waiver.

Eligibility depends on qualifying examination performance and programme-specific restrictions.

Confirm the latest scholarship policy before applying.`,
    sourceUrl: SOURCES.rulebook,
  },

  {
    section: "Scholarships",
    title: "Sports scholarship",
    content: `The 2025–26 student rulebook describes the Brainware Krira Ratna Scholarship for students with eligible sporting achievements.

The benefit is a semester-specific tuition fee waiver with conditions based on achievement level.

Confirm current eligibility with the university.`,
    sourceUrl: SOURCES.rulebook,
  },
];

const normalizeTitle = (title) =>
  title.toLowerCase().replace(/\s+/g, " ").trim();

const getSeedId = (title) =>
  createHash("sha256")
    .update(`campusbot-knowledge-v1:${normalizeTitle(title)}`)
    .digest("hex")
    .slice(0, 24);

const seedKnowledge = async () => {
  const apply = process.argv.includes("--apply");
  const update = process.argv.includes("--update");

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected");
  console.log("Database:", mongoose.connection.name);
  console.log("Mode:", apply ? "APPLY" : "PREVIEW");

  const existing = await UniversityInfo.find().lean();

  const existingTitles = new Map(
    existing.map((item) => [normalizeTitle(item.title), item]),
  );

  const stats = {
    inserted: 0,
    updated: 0,
    skipped: 0,
  };

  for (const entry of entries) {
    const key = normalizeTitle(entry.title);
    const id = getSeedId(entry.title);

    const existingEntry = existingTitles.get(key);

    const seedRecord = existing.find((item) => String(item._id) === id);

    if (existingEntry || seedRecord) {
      if (
        update &&
        seedRecord &&
        existingEntry &&
        String(existingEntry._id) === id
      ) {
        if (apply) {
          await UniversityInfo.updateOne(
            { _id: id },
            { $set: entry },
            { runValidators: true },
          );
        }

        console.log(`UPDATE: ${entry.title}`);
        stats.updated++;
      } else {
        console.log(`SKIP: ${entry.title}`);
        stats.skipped++;
      }

      continue;
    }

    if (apply) {
      await UniversityInfo.updateOne(
        { _id: id },
        { $setOnInsert: entry },
        {
          upsert: true,
          runValidators: true,
        },
      );
    }

    existingTitles.set(key, entry);

    console.log(`ADD: ${entry.title}`);
    stats.inserted++;
  }

  console.table(stats);

  const total = await UniversityInfo.countDocuments();

  console.log("Current knowledge entries:", total);

  if (!apply) {
    console.log("Preview complete. No database changes made.");
  }
};

seedKnowledge()
  .catch((error) => {
    console.error("Seeder failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
