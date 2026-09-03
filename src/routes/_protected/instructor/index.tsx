import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	BookOpen,
	DollarSign,
	GraduationCap,
	PlusIcon,
	Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { SectionBoundary } from "#/components/shared/section-boundary";
import { Button } from "#/components/ui/button";
import { getInstructorAccessOptions } from "#/features/instructor/access/queries";
import { AnalyticsEmptyArt } from "#/features/instructor/dashboard/components/dashboard-illustrations";
import { NeedsAttention } from "#/features/instructor/dashboard/components/needs-attention";
import { TeachingNow } from "#/features/instructor/dashboard/components/teaching-now";
import { YourCourses } from "#/features/instructor/dashboard/components/your-courses";
import { getInstructorHomeOptions } from "#/features/instructor/dashboard/queries";
import type { IInstructorDashboardOverview } from "#/features/instructor/dashboard/types";
import {
	ApplicationRejectedArt,
	ReviewPendingArt,
} from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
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
import { authClient } from "#/lib/auth-client";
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

function greeting() {
	const hour = new Date().getHours();
	if (hour < 12) return "Good morning";
	if (hour < 17) return "Good afternoon";
	return "Good evening";
}

function Section({
	id,
	title,
	action,
	children,
}: {
	id: string;
	title: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section aria-labelledby={id} className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-2">
				<h2 id={id} className="font-medium text-muted-foreground text-sm">
					{title}
				</h2>
				{action}
			</div>
			{children}
		</section>
	);
}

function InstructorDashboard() {
	const { data: session } = authClient.useSession();
	const { data: access } = useQuery(getInstructorAccessOptions());
	const canViewDashboard = !!access?.hasFullAccess;
	const { data: profile } = useQuery({
		...getProfileOptions(),
		enabled: !canViewDashboard,
	});

	const {
		data: home,
		isLoading,
		error,
	} = useQuery({
		...getInstructorHomeOptions(),
		enabled: canViewDashboard,
	});

	const overview = home?.overview;
	const revenue = home?.revenue;
	const enrollmentTrend = home?.enrollmentTrend;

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

	const firstName = session?.user?.name?.split(" ")[0];

	return (
		<DashboardScaffold
			title={firstName ? `${greeting()}, ${firstName}` : greeting()}
			description="Your classes, what needs you, and how your courses are doing."
			isLoading={!canViewDashboard || isLoading}
		>
			<Section
				id="teaching-now"
				title="Your classes"
				action={
					<Button asChild size="sm" variant="ghost">
						<Link to="/instructor/classes">View all classes</Link>
					</Button>
				}
			>
				<SectionBoundary text="Your classes could not be loaded.">
					<TeachingNow data={home?.teaching} isLoading={isLoading} />
				</SectionBoundary>
			</Section>

			<Section id="needs-attention" title="Needs your attention">
				<SectionBoundary>
					<NeedsAttention data={home?.actionItems} isLoading={isLoading} />
				</SectionBoundary>
			</Section>

			<Section
				id="your-courses"
				title="Your courses"
				action={
					<Button asChild size="sm" variant="ghost">
						<Link to="/instructor/courses/create">
							<PlusIcon /> New course
						</Link>
					</Button>
				}
			>
				<SectionBoundary text="Your courses could not be loaded.">
					<YourCourses courses={home?.courses ?? []} isLoading={isLoading} />
				</SectionBoundary>
			</Section>

			<Section id="teaching-totals" title="Totals">
				<SectionBoundary>
					<MetricBand
						stats={STAT_CARDS}
						overview={overview ?? EMPTY_OVERVIEW}
						revenueSeries={revenue?.byMonth}
						className="xl:grid-cols-4"
					/>
				</SectionBoundary>
			</Section>

			<SectionBoundary text="Analytics could not be loaded.">
				<AnalyticsSection
					hasData={hasAnalytics}
					emptyArt={<AnalyticsEmptyArt />}
					emptyTitle="No analytics yet, trends appear once students start enrolling."
					gridClassName="md:grid-cols-2 lg:grid-cols-3"
				>
					{hasRevenueTrend && (
						<RevenueTrendChart data={revenue?.byMonth ?? []} />
					)}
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
			</SectionBoundary>
		</DashboardScaffold>
	);
}
