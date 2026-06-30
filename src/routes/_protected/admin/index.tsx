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
import { LoadingState } from "#/components/shared/loading-state";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import TotalEnrollmentsChart from "#/features/admin/dashboard/components/total-enrollments";
import TotalVisitorsChart from "#/features/admin/dashboard/components/total-visitors";
import {
	getAdminDashboardOverviewOptions,
	getAdminDashboardRevenueOptions,
} from "#/features/admin/dashboard/queries";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_protected/admin/")({
	component: AdminDashboard,
});

const statCards = [
	{
		title: "Total Courses",
		key: "totalCourses" as const,
		subtitle: (o: { publishedCourses: number; draftCourses: number }) =>
			`${o.publishedCourses} published, ${o.draftCourses} draft`,
		icon: BookOpen,
		color: "text-blue-600",
		bgColor: "bg-blue-50 dark:bg-blue-950",
	},
	{
		title: "Total Students",
		key: "totalStudents" as const,
		subtitle: () => "Active learners",
		icon: Users,
		color: "text-violet-600",
		bgColor: "bg-violet-50 dark:bg-violet-950",
	},
	{
		title: "Total Enrollments",
		key: "totalEnrollments" as const,
		subtitle: (o: {
			activeEnrollments: number;
			completedEnrollments: number;
		}) => `${o.activeEnrollments} active, ${o.completedEnrollments} completed`,
		icon: GraduationCap,
		color: "text-emerald-600",
		bgColor: "bg-emerald-50 dark:bg-emerald-950",
	},
	{
		title: "Total Revenue",
		key: "totalRevenue" as const,
		format: (v: string) => `$${Number(v).toLocaleString()}`,
		subtitle: () => "All time",
		icon: DollarSign,
		color: "text-amber-600",
		bgColor: "bg-amber-50 dark:bg-amber-950",
	},
	{
		title: "Pending Transactions",
		key: "pendingTransactions" as const,
		subtitle: () => "Awaiting verification",
		icon: Clock,
		color: "text-orange-600",
		bgColor: "bg-orange-50 dark:bg-orange-950",
	},
];

function AdminDashboard() {
	const {
		data: overview,
		isLoading,
		error,
	} = useQuery(getAdminDashboardOverviewOptions());
	const { data: revenue } = useQuery(getAdminDashboardRevenueOptions());

	if (isLoading) {
		return <LoadingState />;
	}

	if (error) {
		return <ErrorState error={error as Error} />;
	}

	const safeOverview = overview ?? {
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

	return (
		<div className="flex flex-col gap-6 py-4">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-semibold tracking-tight">
					Dashboard Overview
				</h1>
				<p className="text-muted-foreground">
					Platform statistics and performance metrics
				</p>
			</div>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
				{statCards.map((stat) => {
					const value = safeOverview[stat.key as keyof typeof safeOverview];
					return (
						<Card
							key={stat.title}
							className="relative overflow-hidden transition-all hover:shadow-md"
						>
							<CardHeader className="flex flex-row items-center justify-between pb-2">
								<CardTitle className="text-sm font-medium text-muted-foreground">
									{stat.title}
								</CardTitle>
								<div className={cn("p-2 rounded-lg", stat.bgColor)}>
									<stat.icon className={cn("size-5", stat.color)} />
								</div>
							</CardHeader>
							<CardContent>
								<div className="text-3xl font-bold tracking-tight">
									{stat.format
										? stat.format(String(value ?? 0))
										: String(value ?? 0)}
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									{stat.subtitle(safeOverview)}
								</p>
							</CardContent>
							<div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-primary/0 via-primary/20 to-primary/0" />
						</Card>
					);
				})}
			</div>

			<div className="grid gap-6 md:grid-cols-2">
				<TotalEnrollmentsChart data={revenue?.byMonth ?? []} />
				<TotalVisitorsChart data={revenue?.byCourse ?? []} />
			</div>
		</div>
	);
}
