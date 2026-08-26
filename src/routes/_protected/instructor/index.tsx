import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, DollarSign, GraduationCap, Users } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { Button } from "#/components/ui/button";
import { AnalyticsEmptyArt } from "#/features/instructor/dashboard/components/dashboard-illustrations";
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
import {
	AnalyticsSection,
	DashboardScaffold,
	EMPTY_DASHBOARD_OVERVIEW,
	EnrollmentTrendChart,
	MetricBand,
	RevenueByCourseChart,
	RevenueTrendChart,
	type StatDef,
} from "#/features/shared/dashboard";
import { formatMoney, formatNumber } from "#/lib/format";

export const Route = createFileRoute("/_protected/instructor/")({
	component: InstructorDashboard,
});

const STAT_CARDS: StatDef<IInstructorDashboardOverview>[] = [
	{
		title: "Courses",
		key: "totalCourses",
		icon: BookOpen,
		hint: (o) =>
			`${formatNumber(o.publishedCourses)} published · ${formatNumber(o.draftCourses)} draft`,
		link: { to: "/instructor/courses" },
	},
	{
		title: "Students",
		key: "totalStudents",
		icon: Users,
		hint: () => "Enrolled in your courses",
		link: { to: "/instructor/students" },
	},
	{
		title: "Enrollments",
		key: "totalEnrollments",
		icon: GraduationCap,
		hint: (o) =>
			`${formatNumber(o.activeEnrollments)} active · ${formatNumber(o.completedEnrollments)} completed`,
		link: { to: "/instructor/enrollments" },
	},
	{
		title: "Revenue",
		key: "totalRevenue",
		icon: DollarSign,
		format: formatMoney,
		hint: () => "All time",
		revenueTrend: true,
		link: { to: "/instructor/finance" },
	},
];

const EMPTY_OVERVIEW: IInstructorDashboardOverview = {
	...EMPTY_DASHBOARD_OVERVIEW,
	averageRating: "0",
};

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
				<div className="flex min-h-[420px] items-center justify-center py-4">
					<EmptyState
						art={<ReviewPendingArt />}
						title="Application under review, you'll be notified once it's approved."
					/>
				</div>
			);
		}
		if (status === "rejected") {
			return (
				<div className="flex min-h-[420px] items-center justify-center py-4">
					<EmptyState
						art={<ApplicationRejectedArt />}
						title="Application not approved, review the feedback and resubmit."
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

	if (error) {
		return (
			<ErrorState text="We couldn't load your dashboard. Please try again." />
		);
	}

	const hasRevenueTrend = (revenue?.byMonth?.length ?? 0) > 0;
	const hasRevenueByCourse = (revenue?.byCourse?.length ?? 0) > 0;
	const hasEnrollTrend = (enrollmentTrend?.length ?? 0) > 0;
	const hasAnalytics = hasRevenueTrend || hasRevenueByCourse || hasEnrollTrend;

	return (
		<DashboardScaffold
			title="Your teaching at a glance"
			description="Courses, students, and earnings in one place."
			isLoading={!canViewDashboard || isLoading}
		>
			<section
				aria-labelledby="teaching-totals"
				className="flex flex-col gap-3"
			>
				<h2
					id="teaching-totals"
					className="font-medium text-muted-foreground text-sm"
				>
					Totals
				</h2>
				<MetricBand
					stats={STAT_CARDS}
					overview={overview ?? EMPTY_OVERVIEW}
					revenueSeries={revenue?.byMonth}
					className="xl:grid-cols-4"
				/>
			</section>

			<AnalyticsSection
				hasData={hasAnalytics}
				emptyArt={<AnalyticsEmptyArt />}
				emptyTitle="No analytics yet, trends appear once students start enrolling."
				gridClassName="md:grid-cols-2 lg:grid-cols-3"
			>
				{hasRevenueTrend && <RevenueTrendChart data={revenue?.byMonth ?? []} />}
				{hasRevenueByCourse && (
					<RevenueByCourseChart
						data={revenue?.byCourse ?? []}
						description="Revenue breakdown across your courses"
					/>
				)}
				{hasEnrollTrend && (
					<EnrollmentTrendChart data={enrollmentTrend ?? []} />
				)}
			</AnalyticsSection>
		</DashboardScaffold>
	);
}
