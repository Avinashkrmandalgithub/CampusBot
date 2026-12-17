import {
  getDashboardStats,
  getWeeklyTrend,
  getTopQueries,
  getCategoryAnalytics,
  getSourceAnalytics,
  getLanguageAnalytics,
  getRecentUpdates,
  getCompleteDashboard,
} from "../services/analytics.service.js";

const handleError = (res, error) => {
  console.error("Analytics Error:", error.name);

  return res.status(500).json({
    success: false,
    error: "Unable to fetch analytics",
  });
};

const analyticsHandler = (service, key) => {
  return async (req, res) => {
    try {
      const data = await service();

      res.set("Cache-Control", "private, no-store");

      return res.status(200).json({
        success: true,
        [key]: data,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return handleError(res, error);
    }
  };
};

export const fetchDashboard = analyticsHandler(
  getCompleteDashboard,
  "dashboard",
);

export const fetchDashboardStats = analyticsHandler(getDashboardStats, "stats");

export const fetchWeeklyTrend = analyticsHandler(getWeeklyTrend, "weeklyTrend");

export const fetchTopQueries = analyticsHandler(getTopQueries, "topQueries");

export const fetchCategoryAnalytics = analyticsHandler(
  getCategoryAnalytics,
  "categories",
);

export const fetchSourceAnalytics = analyticsHandler(
  getSourceAnalytics,
  "sources",
);

export const fetchLanguageAnalytics = analyticsHandler(
  getLanguageAnalytics,
  "languages",
);

export const fetchRecentUpdates = analyticsHandler(
  getRecentUpdates,
  "recentUpdates",
);
