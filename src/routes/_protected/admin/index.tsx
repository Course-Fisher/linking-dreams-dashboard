import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	BookOpen,
	Clock,
	DollarSign,
	GraduationCap,
	type LucideIcon,
	Users,
} from "lucide-react";
import { DashboardLoadingArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { momTrend, StatCard } from "#/components/shared/stat-card";
import TotalEnrollmentsChart from "#/features/admin/dashboard/components/total-enrollments";
import TotalVisitorsChart from "#/features/admin/dashboard/components/total-visitors";
import {
	getAdminDashboardOverviewOptions,
	getAdminDashboardRevenueOptions,
} from "#/features/admin/dashboard/queries";
import type { IAdminDashboardOverview } from "#/features/admin/dashboard/types";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected/admin/")({
	component: AdminDashboard,
});

interface StatDef {
	title: string;
	key: keyof IAdminDashboardOverview;
	icon: LucideIcon;
	hint: (o: IAdminDashboardOverview) => string;
	format?: (n: number) => string;
	revenueTrend?: boolean;
}

const STAT_CARDS: StatDef[] = [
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

const EMPTY_OVERVIEW: IAdminDashboardOverview = {
	publishedCourses: 0,
	draftCourses: 0,
	activeEnrollments: 0,
	completedEnrollments: 0,
	totalCourses: 0,
	totalStudents: 0,
	totalEnrollments: 0,
	totalRevenue: "0",
	pendingTransactions: 0,
};

function greeting() {
	const h = new Date().getHours();
	if (h < 12) return "Good morning";
	if (h < 18) return "Good afternoon";
	return "Good evening";
}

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

	const o = overview ?? EMPTY_OVERVIEW;
	const firstName = session?.user.name?.split(" ")[0];

	return (
		<ListCard
			title="Platform overview"
			description="Key metrics and performance across the platform."
			isLoading={isLoading}
			loading={
				<LoadingState
					art={<DashboardLoadingArt />}
					text="Loading your dashboard…"
				/>
			}
		>
			<div className="flex flex-col gap-6">
				<p className="text-sm text-muted-foreground">
					{greeting()}
					{firstName ? `, ${firstName}` : ""}
				</p>

				<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
					{STAT_CARDS.map((stat, i) => (
						<StatCard
							key={stat.title}
							label={stat.title}
							value={Number(o[stat.key] ?? 0)}
							icon={stat.icon}
							format={stat.format}
							hint={stat.hint(o)}
							trend={stat.revenueTrend ? momTrend(revenue?.byMonth) : undefined}
							series={
								stat.revenueTrend
									? revenue?.byMonth?.map((m) => Number(m.amount))
									: undefined
							}
							className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:[animation-fill-mode:both]"
							style={{ animationDelay: `${i * 50}ms` }}
						/>
					))}
				</div>

				<div className="flex flex-col gap-4">
					<h2 className="text-sm font-medium text-muted-foreground">
						Analytics
					</h2>
					<div className="grid gap-4 md:grid-cols-2">
						<TotalEnrollmentsChart data={revenue?.byMonth ?? []} />
						<TotalVisitorsChart data={revenue?.byCourse ?? []} />
					</div>
				</div>
			</div>
		</ListCard>
	);
}
