import { useQuery } from "@tanstack/react-query";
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
import { ErrorState } from "#/components/shared/error-state";
import {
	getAdminDashboardOverviewOptions,
	getAdminDashboardRevenueOptions,
} from "#/features/admin/dashboard/queries";
import {
	EMPTY_ADMIN_OVERVIEW,
	type IAdminDashboardOverview,
} from "#/features/admin/dashboard/types";
import {
	AnalyticsSection,
	DashboardScaffold,
	MetricBand,
	RevenueByCourseChart,
	RevenueTrendChart,
	type StatDef,
} from "#/features/shared/dashboard";
import { ScopeBanner } from "#/features/shared/organization/components/scope-banner";
import { useOwnScope } from "#/features/shared/organization/use-permission";
import { formatMoney, formatNumber } from "#/lib/format";

export const Route = createFileRoute("/_protected/admin/")({
	component: AdminDashboard,
});

const ACTION_CARDS: StatDef<IAdminDashboardOverview>[] = [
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
		hint: (o) =>
			o.pendingRefunds > 0 ? "Awaiting decision" : "No open requests",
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

const STAT_CARDS: StatDef<IAdminDashboardOverview>[] = [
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
		link: { to: "/admin/finance/balance-history" },
	},
];

function AdminDashboard() {
	const {
		data: overview,
		isLoading,
		error,
	} = useQuery(getAdminDashboardOverviewOptions());
	const { data: revenue } = useQuery(getAdminDashboardRevenueOptions());
	const { isScoped } = useOwnScope();

	const data = overview ?? EMPTY_ADMIN_OVERVIEW;

	const actionCards = isScoped
		? ACTION_CARDS.filter(
				(card) => card.key !== "pendingInstructorApplications",
			)
		: ACTION_CARDS;

	if (error) {
		return (
			<ErrorState text="We couldn't load your dashboard. Please try again." />
		);
	}

	return (
		<DashboardScaffold
			title="Platform overview"
			description="Key metrics and performance across the platform."
			isLoading={isLoading}
		>
			<ScopeBanner />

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
					stats={actionCards}
					overview={data}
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
					stats={STAT_CARDS}
					overview={data}
					revenueSeries={revenue?.byMonth}
					className="xl:grid-cols-4"
				/>
			</section>

			<AnalyticsSection>
				<RevenueTrendChart data={revenue?.byMonth ?? []} />
				<RevenueByCourseChart data={revenue?.byCourse ?? []} />
			</AnalyticsSection>
		</DashboardScaffold>
	);
}
