import express from "express";

import { adminAuth } from "../middleware/adminAuth.js";

import {
  fetchDashboard,
  fetchDashboardStats,
  fetchWeeklyTrend,
  fetchTopQueries,
  fetchCategoryAnalytics,
  fetchSourceAnalytics,
  fetchLanguageAnalytics,
  fetchRecentUpdates,
} from "../controllers/analytics.controller.js";

const router = express.Router();

router.use(adminAuth);
router.get("/dashboard", fetchDashboard);
router.get("/stats", fetchDashboardStats);
router.get("/weekly-trend", fetchWeeklyTrend);
router.get("/top-queries", fetchTopQueries);
router.get("/categories", fetchCategoryAnalytics);
router.get("/sources", fetchSourceAnalytics);
router.get("/languages", fetchLanguageAnalytics);
router.get("/recent-updates", fetchRecentUpdates);

export default router;
