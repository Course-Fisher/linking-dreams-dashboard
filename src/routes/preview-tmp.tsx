import { createFileRoute } from "@tanstack/react-router";
import {
	BookOpen,
	ClipboardCheck,
	DollarSign,
	GraduationCap,
	ReceiptText,
	Undo2,
	UserCheck,
	Users,
} from "lucide-react";
import {
	AnalyticsSection,
	DashboardScaffold,
	MetricBand,
	type StatDef,
} from "#/features/shared/dashboard";
import { formatMoney, formatNumber } from "#/lib/format";

export const Route = createFileRoute("/preview-tmp")({ component: Preview });

interface O {
	pendingVerificationTransactions: number;
	pendingInstructorApplications: number;
	pendingRefunds: number;
	pendingCourseReviews: number;
	totalCourses: number;
	totalStudents: number;
	totalEnrollments: number;
	totalRevenue: string;
	publishedCourses: number;
	draftCourses: number;
	activeEnrollments: number;
	completedEnrollments: number;
}

const DATA: O = {
	pendingVerificationTransactions: 3,
	pendingInstructorApplications: 0,
	pendingRefunds: 12,
	pendingCourseReviews: 0,
	totalCourses: 48,
	totalStudents: 1284,
	totalEnrollments: 3176,
	totalRevenue: "1284500",
	publishedCourses: 41,
	draftCourses: 7,
	activeEnrollments: 2210,
	completedEnrollments: 966,
};

const ACTION: StatDef<O>[] = [
	{
		title: "Payments to verify",
		key: "pendingVerificationTransactions",
		icon: ReceiptText,
		urgent: true,
		hint: (o) =>
			o.pendingVerificationTransactions > 0
				? "Proof submitted, awaiting review"
				: "No payments awaiting review",
		link: { to: "/admin/transactions", search: { status: "pending" } },
		linkLabel: "Review payments",
	},
	{
		title: "Instructor applications",
		key: "pendingInstructorApplications",
		icon: UserCheck,
		urgent: true,
		hint: (o) =>
			o.pendingInstructorApplications > 0
				? "Awaiting approval"
				: "No pending applications",
		link: { to: "/admin/instructors", search: { status: "pending" } },
		linkLabel: "Review applications",
	},
	{
		title: "Refund requests",
		key: "pendingRefunds",
		icon: Undo2,
		urgent: true,
		hint: (o) => (o.pendingRefunds > 0 ? "Awaiting decision" : "No open requests"),
		link: { to: "/admin/refunds", search: { status: "pending" } },
		linkLabel: "Review refunds",
	},
	{
		title: "Course review requests",
		key: "pendingCourseReviews",
		icon: ClipboardCheck,
		urgent: true,
		hint: (o) =>
			o.pendingCourseReviews > 0
				? "Submitted for review"
				: "No courses awaiting review",
		link: { to: "/admin/courses", search: { reviewStatus: "pending" } },
		linkLabel: "Review courses",
	},
];

const STATS: StatDef<O>[] = [
	{
		title: "Total courses",
		key: "totalCourses",
		icon: BookOpen,
		hint: (o) =>
			`${formatNumber(o.publishedCourses)} published · ${formatNumber(o.draftCourses)} draft`,
		link: { to: "/admin/courses" },
	},
	{
		title: "Total students",
		key: "totalStudents",
		icon: Users,
		hint: () => "Active learners",
		link: { to: "/admin/students" },
	},
	{
		title: "Total enrollments",
		key: "totalEnrollments",
		icon: GraduationCap,
		hint: (o) =>
			`${formatNumber(o.activeEnrollments)} active · ${formatNumber(o.completedEnrollments)} completed`,
		link: { to: "/admin/enrollments" },
	},
	{
		title: "Total revenue",
		key: "totalRevenue",
		icon: DollarSign,
		format: formatMoney,
		hint: () => "All time",
		revenueTrend: true,
		link: { to: "/admin/finance" },
	},
];

const SERIES = [
	{ month: "2026-03", amount: "180000" },
	{ month: "2026-04", amount: "212000" },
	{ month: "2026-05", amount: "198000" },
	{ month: "2026-06", amount: "241000" },
];

function Preview() {
	const dark =
		typeof window !== "undefined" && window.location.search.includes("dark");

	return (
		<div
			className={`mx-auto flex h-svh max-w-[1240px] flex-col bg-background px-4 ${dark ? "dark" : ""}`}
		>
			<DashboardScaffold
				title="Platform overview"
				description="Key metrics and performance across the platform."
			>
				<section
					aria-labelledby="needs-attention"
					className="flex flex-col gap-3"
				>
					<h2
						id="needs-attention"
						className="font-medium text-muted-foreground text-sm"
					>
						Needs attention
					</h2>
					<MetricBand
						stats={ACTION}
						overview={DATA}
						className="xl:grid-cols-4"
						tourId={null}
					/>
				</section>

				<section
					aria-labelledby="platform-totals"
					className="flex flex-col gap-3"
				>
					<h2
						id="platform-totals"
						className="font-medium text-muted-foreground text-sm"
					>
						Totals
					</h2>
					<MetricBand
						stats={STATS}
						overview={DATA}
						revenueSeries={SERIES}
						className="xl:grid-cols-4"
					/>
				</section>

				<AnalyticsSection hasData={false} />
			</DashboardScaffold>
		</div>
	);
}
