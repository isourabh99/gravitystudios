import { AnalyticsMetrics } from "./types";

export function getMockAnalytics(range: "24h" | "7d" | "30d" | "90d" = "7d"): AnalyticsMetrics {
  return {
    totalVisitors: 0,
    visitorsTrend: 0,
    totalPageviews: 0,
    pageviewsTrend: 0,
    avgSessionDuration: "0m 00s",
    sessionDurationTrend: 0,
    bounceRate: 0,
    bounceRateTrend: 0,
    activeUsersNow: 0,
    timeRange: range,
    timeline: [],
    referrers: [],
    topProjects: [],
    deviceBreakdown: {
      desktop: 0,
      mobile: 0,
      tablet: 0,
    },
    browserBreakdown: {
      chrome: 0,
      safari: 0,
      edge: 0,
      firefox: 0,
      other: 0,
    },
    geographicBreakdown: [],
  };
}
