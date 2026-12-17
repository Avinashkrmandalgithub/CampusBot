import express from "express";

import { adminAuth } from "../middleware/adminAuth.js";

import {
  getPendingQueries,
  getFrequentUnansweredQueries,
  convertQueryToFAQ,
  ignoreQuery,
} from "../controllers/queryReview.controller.js";

const router = express.Router();

router.use(adminAuth);
router.get("/pending", getPendingQueries);
router.get("/frequent", getFrequentUnansweredQueries);
router.post("/:id/convert-to-faq", convertQueryToFAQ);
router.patch("/:id/ignore", ignoreQuery);

export default router;
