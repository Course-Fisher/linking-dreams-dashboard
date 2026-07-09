import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	BookOpen,
	Clock,
	DollarSign,
	GraduationCap,
	Users,
} from "lucide-react";
import { ErrorState } from "#/components/shared/error-state";
import {
	getAdminDashboardOverviewOptions,
	getAdminDashboardRevenueOptions,
} from "#/features/admin/dashboard/queries";
import type { IAdminDashboardOverview } from "#/features/admin/dashboard/types";
import {
	AnalyticsSection,
	DashboardScaffold,
	EMPTY_DASHBOARD_OVERVIEW,
	RevenueByCourseChart,
	RevenueTrendChart,
	StatCardGrid,
	type StatDef,
} from "#/features/shared/dashboard";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected/admin/")({
	component: AdminDashboard,
});

const STAT_CARDS: StatDef<IAdminDashboardOverview>[] = [
	{
		title: "Total Courses",
		key: "totalCourses",
		icon: BookOpen,
		hint: (o) => `${o.publishedCourses} published · ${o.draftCourses} draft`,
	},
	{
		title: "Total Students",
		key: "totalStudents",
		icon: Users,
		hint: () => "Active learners",
	},
	{
		title: "Total Enrollments",
		key: "totalEnrollments",
		icon: GraduationCap,
		hint: (o) =>
			`${o.activeEnrollments} active · ${o.completedEnrollments} completed`,
	},
	{
		title: "Total Revenue",
		key: "totalRevenue",
		icon: DollarSign,
		format: (n) => `$${n.toLocaleString()}`,
		hint: () => "All time",
		revenueTrend: true,
	},
	{
		title: "Pending Transactions",
		key: "pendingTransactions",
		icon: Clock,
		hint: () => "Awaiting verification",
	},
];

function AdminDashboard() {
	const { data: session } = authClient.useSession();
	const {
		data: overview,
		isLoading,
		error,
	} = useQuery(getAdminDashboardOverviewOptions());
	const { data: revenue } = useQuery(getAdminDashboardRevenueOptions());

	if (error) {
		return (
			<ErrorState text="We couldn't load your dashboard. Please try again." />
		);
	}

	return (
		<DashboardScaffold
			title="Platform overview"
			description="Key metrics and performance across the platform."
			userName={session?.user.name}
			isLoading={isLoading}
		>
			<StatCardGrid
				stats={STAT_CARDS}
				overview={overview ?? EMPTY_DASHBOARD_OVERVIEW}
				revenueSeries={revenue?.byMonth}
			/>

			<AnalyticsSection>
				<RevenueTrendChart data={revenue?.byMonth ?? []} />
				<RevenueByCourseChart data={revenue?.byCourse ?? []} />
			</AnalyticsSection>
		</DashboardScaffold>
	);
}
