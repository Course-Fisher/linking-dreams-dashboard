import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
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
import EnrollmentTrendChart from "#/features/instructor/dashboard/components/enrollment-trend-chart";
import RevenueByCourseChart from "#/features/instructor/dashboard/components/revenue-by-course-chart";
import RevenueTrendChart from "#/features/instructor/dashboard/components/revenue-trend-chart";
import {
	getInstructorDashboardEnrollmentTrendOptions,
	getInstructorDashboardOverviewOptions,
	getInstructorDashboardRevenueOptions,
} from "#/features/instructor/dashboard/queries";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { getCurrentOrganizationOptions } from "#/features/instructor/organization/queries";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_protected/instructor/")({
	component: InstructorDashboard,
});

const statCards = [
	{
		title: "My Courses",
		key: "totalCourses" as const,
		subtitle: (o: { publishedCourses: number; draftCourses: number }) =>
			`${o.publishedCourses} published, ${o.draftCourses} draft`,
		icon: BookOpen,
		color: "text-blue-600",
		bgColor: "bg-blue-50 dark:bg-blue-950",
	},
	{
		title: "My Students",
		key: "totalStudents" as const,
		subtitle: () => "Enrolled in your courses",
		icon: Users,
		color: "text-violet-600",
		bgColor: "bg-violet-50 dark:bg-violet-950",
	},
	{
		title: "Enrollments",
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
		title: "My Revenue",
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
		subtitle: () => "Awaiting your review",
		icon: Clock,
		color: "text-orange-600",
		bgColor: "bg-orange-50 dark:bg-orange-950",
	},
];

function InstructorDashboard() {
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const { data: profile } = useQuery(getProfileOptions());
	const isApproved = profile?.verificationStatus === "approved";
	const canViewDashboard = organization?.kind === "instructor" && isApproved;

	const {
		data: overview,
		isLoading,
		error,
	} = useQuery({
		...getInstructorDashboardOverviewOptions(),
		enabled: canViewDashboard,
	});
	const { data: revenue } = useQuery({
		...getInstructorDashboardRevenueOptions(),
		enabled: canViewDashboard,
	});
	const { data: enrollmentTrend } = useQuery({
		...getInstructorDashboardEnrollmentTrendOptions(),
		enabled: canViewDashboard,
	});

	if (!canViewDashboard) {
		const status = profile?.verificationStatus;
		if (status === "pending") {
			return (
				<div className="flex flex-col items-center justify-center gap-4 min-h-[400px] text-center">
					<div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
						<Clock className="size-7 text-amber-600" />
					</div>
					<div className="flex flex-col gap-1">
						<h2 className="text-xl font-semibold">Application Under Review</h2>
						<p className="text-sm text-muted-foreground max-w-sm">
							Your instructor application is being reviewed by the admin team.
							You'll be notified once it's approved.
						</p>
					</div>
				</div>
			);
		}
		if (status === "rejected") {
			return (
				<div className="flex flex-col items-center justify-center gap-4 min-h-[400px] text-center">
					<div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
						<GraduationCap className="size-7 text-destructive" />
					</div>
					<div className="flex flex-col gap-1">
						<h2 className="text-xl font-semibold">Application Not Approved</h2>
						<p className="text-sm text-muted-foreground max-w-sm">
							Your instructor application was not approved. Please contact
							support or re-submit your onboarding.
						</p>
					</div>
					<Link
						to="/instructor/onboarding"
						className="text-sm font-medium underline underline-offset-4"
					>
						Go to Onboarding
					</Link>
				</div>
			);
		}
		return <LoadingState />;
	}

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
		averageRating: "0",
	};

	return (
		<div className="flex flex-col gap-6 py-4">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-semibold tracking-tight">
					Instructor Dashboard
				</h1>
				<p className="text-muted-foreground">
					Your courses, students, and earnings at a glance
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

			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{revenue?.byMonth && revenue.byMonth.length > 0 && (
					<RevenueTrendChart data={revenue.byMonth} />
				)}
				{revenue?.byCourse && revenue.byCourse.length > 0 && (
					<RevenueByCourseChart data={revenue.byCourse} />
				)}
				{enrollmentTrend && enrollmentTrend.length > 0 && (
					<EnrollmentTrendChart data={enrollmentTrend} />
				)}
			</div>
		</div>
	);
}
