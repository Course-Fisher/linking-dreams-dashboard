import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	BookOpen,
	Clock,
	DollarSign,
	GraduationCap,
	type LucideIcon,
	Users,
} from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { DashboardLoadingArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { momTrend, StatCard } from "#/components/shared/stat-card";
import { Button } from "#/components/ui/button";
import { AnalyticsEmptyArt } from "#/features/instructor/dashboard/components/dashboard-illustrations";
import EnrollmentTrendChart from "#/features/instructor/dashboard/components/enrollment-trend-chart";
import RevenueByCourseChart from "#/features/instructor/dashboard/components/revenue-by-course-chart";
import RevenueTrendChart from "#/features/instructor/dashboard/components/revenue-trend-chart";
import {
	getInstructorDashboardEnrollmentTrendOptions,
	getInstructorDashboardOverviewOptions,
	getInstructorDashboardRevenueOptions,
} from "#/features/instructor/dashboard/queries";
import type { IInstructorDashboardOverview } from "#/features/instructor/dashboard/types";
import {
	ApplicationRejectedArt,
	ReviewPendingArt,
} from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { getCurrentOrganizationOptions } from "#/features/instructor/organization/queries";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected/instructor/")({
	component: InstructorDashboard,
});

interface StatDef {
	title: string;
	key: keyof IInstructorDashboardOverview;
	icon: LucideIcon;
	hint: (o: IInstructorDashboardOverview) => string;
	format?: (n: number) => string;
	revenueTrend?: boolean;
}

const STAT_CARDS: StatDef[] = [
	{
		title: "My Courses",
		key: "totalCourses",
		icon: BookOpen,
		hint: (o) => `${o.publishedCourses} published · ${o.draftCourses} draft`,
	},
	{
		title: "My Students",
		key: "totalStudents",
		icon: Users,
		hint: () => "Enrolled in your courses",
	},
	{
		title: "Enrollments",
		key: "totalEnrollments",
		icon: GraduationCap,
		hint: (o) =>
			`${o.activeEnrollments} active · ${o.completedEnrollments} completed`,
	},
	{
		title: "My Revenue",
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
		hint: () => "Awaiting your review",
	},
];

const EMPTY_OVERVIEW: IInstructorDashboardOverview = {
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

function greeting() {
	const h = new Date().getHours();
	if (h < 12) return "Good morning";
	if (h < 18) return "Good afternoon";
	return "Good evening";
}

function InstructorDashboard() {
	const { data: session } = authClient.useSession();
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
				<div className="flex min-h-[420px] items-center justify-center py-4">
					<EmptyState
						art={<ReviewPendingArt />}
						title="Application under review"
						description="Your instructor application is being reviewed by the admin team. You'll be notified as soon as it's approved."
					/>
				</div>
			);
		}
		if (status === "rejected") {
			return (
				<div className="flex min-h-[420px] items-center justify-center py-4">
					<EmptyState
						art={<ApplicationRejectedArt />}
						title="Application not approved"
						description="Your instructor application wasn't approved. Review the feedback and resubmit your onboarding, or contact support."
						action={
							<Button asChild>
								<Link to="/onboarding">Go to onboarding</Link>
							</Button>
						}
					/>
				</div>
			);
		}
	}

	if (error) return <ErrorState error={error as Error} />;

	const o = overview ?? EMPTY_OVERVIEW;
	const firstName = session?.user.name?.split(" ")[0];

	const hasRevenueTrend = (revenue?.byMonth?.length ?? 0) > 0;
	const hasRevenueByCourse = (revenue?.byCourse?.length ?? 0) > 0;
	const hasEnrollTrend = (enrollmentTrend?.length ?? 0) > 0;
	const hasAnalytics = hasRevenueTrend || hasRevenueByCourse || hasEnrollTrend;

	return (
		<ListCard
			title="Your teaching at a glance"
			description="Courses, students, and earnings in one place."
			isLoading={!canViewDashboard || isLoading}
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

				<div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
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
					{hasAnalytics ? (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{hasRevenueTrend && (
								<RevenueTrendChart data={revenue?.byMonth ?? []} />
							)}
							{hasRevenueByCourse && (
								<RevenueByCourseChart data={revenue?.byCourse ?? []} />
							)}
							{hasEnrollTrend && (
								<EnrollmentTrendChart data={enrollmentTrend ?? []} />
							)}
						</div>
					) : (
						<div className="rounded-xl border bg-card">
							<EmptyState
								className="py-12"
								art={<AnalyticsEmptyArt />}
								title="No analytics yet"
								description="Once students start enrolling and purchasing your courses, revenue and enrollment trends will appear here."
							/>
						</div>
					)}
				</div>
			</div>
		</ListCard>
	);
}
