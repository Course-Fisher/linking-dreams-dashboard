import type { TourConfig, TourStep } from "./types";

/** Stable `data-tour` target names, shared between the configs below and the
 * elements that carry `data-tour={...}` (sidebar items, header, dashboard). */
export const TOUR_TARGETS = {
	dashboardStats: "dashboard-stats",
	dashboardAnalytics: "dashboard-analytics",
	navDashboard: "nav-dashboard",
	navCourses: "nav-courses",
	navCategories: "nav-categories",
	navFinance: "nav-finance",
	navStudents: "nav-students",
	navEnrollments: "nav-enrollments",
	navInstructors: "nav-instructors",
	navUsers: "nav-users",
	navTeam: "nav-team",
	headerTools: "header-tools",
	navTour: "nav-tour",
} as const;

const welcomeStep = (role: string): TourStep => ({
	eyebrow: "Welcome",
	title: `Welcome to your ${role} workspace 👋`,
	content:
		"A quick 60-second tour of where everything lives and how the pieces fit together. You can skip anytime and replay it later.",
});

const statsStep: TourStep = {
	target: TOUR_TARGETS.dashboardStats,
	eyebrow: "Dashboard",
	title: "Your key metrics at a glance",
	content:
		"These cards count up your live totals — courses, students, enrollments, and revenue. The revenue tile also shows its month-over-month trend.",
	placement: "bottom",
};

const analyticsStep: TourStep = {
	target: TOUR_TARGETS.dashboardAnalytics,
	eyebrow: "Dashboard",
	title: "Trends and breakdowns",
	content:
		"Charts below the metrics visualise revenue over time and how it splits across courses, so you can spot what's working.",
	placement: "top",
};

const headerStep: TourStep = {
	target: TOUR_TARGETS.headerTools,
	eyebrow: "Everywhere",
	title: "Theme & notifications",
	content:
		"Switch light/dark mode and open real-time notifications from here — they follow you across every page.",
	placement: "bottom",
};

const replayStep: TourStep = {
	target: TOUR_TARGETS.navTour,
	eyebrow: "That's it!",
	title: "Replay this tour anytime",
	content:
		"You're all set. Re-open this walkthrough whenever you need it from “Take a tour”.",
	placement: "right",
};

const adminTour: TourConfig = {
	id: "admin",
	steps: [
		welcomeStep("admin"),
		statsStep,
		analyticsStep,
		{
			target: TOUR_TARGETS.navCourses,
			eyebrow: "Learning",
			title: "Every course on the platform",
			content:
				"Review, publish, and manage all courses here — plus organise them with Categories just below.",
			placement: "right",
		},
		{
			target: TOUR_TARGETS.navFinance,
			eyebrow: "Finance",
			title: "Money in and out",
			content:
				"Track platform revenue and settlements, issue discount coupons, and process refund requests from this group.",
			placement: "right",
		},
		{
			target: TOUR_TARGETS.navStudents,
			eyebrow: "People",
			title: "Students, enrollments & teachers",
			content:
				"Browse learners, see who's enrolled in what, and review instructor applications waiting for approval.",
			placement: "right",
		},
		{
			target: TOUR_TARGETS.navUsers,
			eyebrow: "Administration",
			title: "Users & permission roles",
			content:
				"Manage platform accounts and the roles that control what each team member can access.",
			placement: "right",
		},
		headerStep,
		replayStep,
	],
};

const instructorTour: TourConfig = {
	id: "instructor",
	steps: [
		welcomeStep("instructor"),
		statsStep,
		analyticsStep,
		{
			target: TOUR_TARGETS.navCourses,
			eyebrow: "Teaching",
			title: "Build and manage your courses",
			content:
				"Create courses, add sections, lessons, resources, and quizzes. Group them with Categories right below.",
			placement: "right",
		},
		{
			target: TOUR_TARGETS.navEnrollments,
			eyebrow: "People",
			title: "Enrollments & refunds",
			content:
				"See who's enrolled in your courses and handle any refund requests they raise.",
			placement: "right",
		},
		{
			target: TOUR_TARGETS.navFinance,
			eyebrow: "Money",
			title: "Earnings & your team",
			content:
				"Track your revenue and settlements under Finance, and invite co-instructors under Team.",
			placement: "right",
		},
		headerStep,
		replayStep,
	],
};

const TOURS: Record<string, TourConfig> = {
	admin: adminTour,
	instructor: instructorTour,
};

export function getTour(id: string | null): TourConfig | undefined {
	return id ? TOURS[id] : undefined;
}
