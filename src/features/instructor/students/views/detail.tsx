import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import {
	BookOpenCheck,
	CircleCheckBig,
	Clock,
	GraduationCap,
	MailIcon,
	PlayCircle,
	Receipt,
	Star,
	TrendingUp,
	Wallet,
} from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { Progress } from "#/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { getStudentAttendanceSummaryOptions } from "#/features/shared/attendance/queries";
import { cn } from "#/lib/utils";
import { StudentPerformanceTab } from "../components/student-performance-tab";
import { StudentResourcesTab } from "../components/student-resources-tab";
import {
	getInstructorStudentActivityOptions,
	getInstructorStudentDetailOptions,
} from "../detail-queries";
import type { IStudentActivityItem, StudentActivityType } from "../types";

function formatWatchTime(totalSeconds: number) {
	if (!totalSeconds) return "0m";
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	if (hours > 0) return `${hours}h ${minutes}m`;
	return `${minutes}m`;
}

function statusVariant(
	status: string,
): "default" | "secondary" | "destructive" | "outline" {
	switch (status) {
		case "completed":
			return "default";
		case "active":
			return "secondary";
		case "cancelled":
		case "refunded":
		case "failed":
			return "destructive";
		default:
			return "outline";
	}
}

const ACTIVITY_META: Record<
	StudentActivityType,
	{ icon: typeof GraduationCap; label: string; color: string; bg: string }
> = {
	enrollment: {
		icon: GraduationCap,
		label: "Enrolled in",
		color: "text-violet-600",
		bg: "bg-violet-50 dark:bg-violet-950",
	},
	lesson_completed: {
		icon: CircleCheckBig,
		label: "Completed a lesson in",
		color: "text-emerald-600",
		bg: "bg-emerald-50 dark:bg-emerald-950",
	},
	lesson_watched: {
		icon: PlayCircle,
		label: "Watched a lesson in",
		color: "text-blue-600",
		bg: "bg-blue-50 dark:bg-blue-950",
	},
	review: {
		icon: Star,
		label: "Reviewed",
		color: "text-amber-600",
		bg: "bg-amber-50 dark:bg-amber-950",
	},
	transaction: {
		icon: Receipt,
		label: "Payment for",
		color: "text-green-600",
		bg: "bg-green-50 dark:bg-green-950",
	},
};

function CourseAttendanceBadge({
	studentId,
	courseId,
}: {
	studentId: string;
	courseId: string;
}) {
	const { data } = useQuery(
		getStudentAttendanceSummaryOptions(studentId, courseId),
	);
	if (!data || data.total === 0) return null;
	return (
		<Badge variant="outline" className="font-normal">
			{data.percentage}% attendance
		</Badge>
	);
}

function activitySecondary(item: IStudentActivityItem) {
	switch (item.type) {
		case "enrollment":
			return item.status ? `Status: ${item.status}` : null;
		case "lesson_completed":
		case "lesson_watched":
			return item.lessonTitle ?? null;
		case "review":
			return item.rating ? `Rated ${item.rating}/5` : null;
		case "transaction":
			return [item.amount, item.status].filter(Boolean).join(" · ") || null;
		default:
			return null;
	}
}

function StudentDetailView({ studentId }: { studentId: string }) {
	const detailQuery = useQuery(getInstructorStudentDetailOptions(studentId));
	const activityQuery = useQuery(
		getInstructorStudentActivityOptions(studentId),
	);

	if (detailQuery.isLoading) {
		return <LoadingState art={<StudentsEmptyArt />} text="Loading student…" />;
	}
	if (detailQuery.isError || !detailQuery.data)
		return (
			<ErrorState text="We couldn't load this student. Please try again." />
		);

	const { student, analytics, courses } = detailQuery.data;

	const stats = [
		{
			label: "Enrollments",
			value: analytics.totalEnrollments,
			hint: `${analytics.activeEnrollments} active`,
			icon: BookOpenCheck,
			color: "text-violet-600",
			bg: "bg-violet-50 dark:bg-violet-950",
		},
		{
			label: "Completed",
			value: analytics.completedEnrollments,
			hint: `${analytics.cancelledEnrollments} cancelled`,
			icon: CircleCheckBig,
			color: "text-emerald-600",
			bg: "bg-emerald-50 dark:bg-emerald-950",
		},
		{
			label: "Total Spent",
			value: Number(analytics.totalSpent || 0).toLocaleString(),
			hint: "Across enrollments",
			icon: Wallet,
			color: "text-green-600",
			bg: "bg-green-50 dark:bg-green-950",
		},
		{
			label: "Lessons Completed",
			value: analytics.lessonsCompleted,
			hint: `${formatWatchTime(analytics.totalWatchedSeconds)} watched`,
			icon: TrendingUp,
			color: "text-blue-600",
			bg: "bg-blue-50 dark:bg-blue-950",
		},
		{
			label: "Reviews Given",
			value: analytics.reviewsGiven,
			hint:
				analytics.averageRatingGiven != null
					? `Avg ${analytics.averageRatingGiven}/5`
					: "No ratings",
			icon: Star,
			color: "text-amber-600",
			bg: "bg-amber-50 dark:bg-amber-950",
		},
		{
			label: "Last Active",
			value: analytics.lastActiveAt
				? formatDistanceToNow(new Date(analytics.lastActiveAt), {
						addSuffix: true,
					})
				: "Never",
			hint: "Lesson activity",
			icon: Clock,
			color: "text-rose-600",
			bg: "bg-rose-50 dark:bg-rose-950",
		},
	];

	const activity = activityQuery.data?.data ?? [];

	return (
		<div className="flex flex-col gap-4 py-4">
			<Card>
				<CardHeader className="flex flex-row items-center gap-4">
					<Avatar className="size-14">
						<AvatarImage src={student.image ?? undefined} alt={student.name} />
						<AvatarFallback className="text-lg font-semibold uppercase">
							{student.name.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="flex flex-col gap-1">
						<CardTitle className="text-xl">{student.name}</CardTitle>
						<CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
							<span className="flex items-center gap-1">
								<MailIcon className="size-3" />
								{student.email}
							</span>
							{student.createdAt && (
								<>
									<span className="text-foreground/40">|</span>
									<span>
										Joined {format(new Date(student.createdAt), "MMM d, yyyy")}
									</span>
								</>
							)}
						</CardDescription>
					</div>
				</CardHeader>
			</Card>

			<div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
				{stats.map((stat) => (
					<Card
						key={stat.label}
						className="relative overflow-hidden transition-all hover:shadow-md"
					>
						<CardHeader className="flex flex-row items-center justify-between pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">
								{stat.label}
							</CardTitle>
							<div className={cn("rounded-lg p-2", stat.bg)}>
								<stat.icon className={cn("size-5", stat.color)} />
							</div>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold tracking-tight">
								{stat.value}
							</div>
							<p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
						</CardContent>
					</Card>
				))}
			</div>

			<Card>
				<CardContent className="pt-6">
					<Tabs defaultValue="courses">
						<TabsList>
							<TabsTrigger value="courses">
								Courses ({courses.length})
							</TabsTrigger>
							<TabsTrigger value="activity">Activity</TabsTrigger>
							<TabsTrigger value="resources">Resources</TabsTrigger>
							<TabsTrigger value="performance">Performance</TabsTrigger>
						</TabsList>

						<TabsContent value="courses" className="pt-4">
							{courses.length === 0 ? (
								<Empty>
									<EmptyTitle>No enrollments</EmptyTitle>
									<EmptyDescription>
										This student is not enrolled in any of your courses yet.
									</EmptyDescription>
								</Empty>
							) : (
								<div className="flex flex-col divide-y">
									{courses.map((course) => (
										<div
											key={course.courseId}
											className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
										>
											<div className="flex items-center justify-between gap-2">
												<span className="flex items-center gap-2 font-medium">
													{course.courseTitle}
													<Badge variant="outline" className="font-normal">
														#{course.crn}
													</Badge>
												</span>
												<Badge variant={statusVariant(course.status)}>
													{course.status}
												</Badge>
											</div>
											<div className="flex items-center gap-3">
												<Progress
													value={course.progressPercent}
													className="h-2 flex-1"
												/>
												<span className="w-28 shrink-0 text-right text-xs text-muted-foreground">
													{course.lessonsCompleted}/{course.totalLessons}{" "}
													lessons ({course.progressPercent}%)
												</span>
											</div>
											<div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
												<span>
													Enrolled{" "}
													{format(new Date(course.enrolledAt), "MMM d, yyyy")}
												</span>
												{course.pricePaid && (
													<>
														<span className="text-foreground/40">|</span>
														<span>Paid {course.pricePaid}</span>
													</>
												)}
											</div>
											<CourseAttendanceBadge
												studentId={studentId}
												courseId={course.courseId.toString()}
											/>
										</div>
									))}
								</div>
							)}
						</TabsContent>

						<TabsContent value="activity" className="pt-4">
							{activityQuery.isLoading ? (
								<LoadingState
									art={<StudentsEmptyArt />}
									text="Loading activity…"
								/>
							) : activity.length === 0 ? (
								<Empty>
									<EmptyTitle>No recent activity</EmptyTitle>
									<EmptyDescription>
										Enrollments, lesson progress, reviews, and payments will
										appear here.
									</EmptyDescription>
								</Empty>
							) : (
								<div className="flex flex-col gap-3">
									{activity.map((item) => {
										const meta = ACTIVITY_META[item.type];
										const secondary = activitySecondary(item);
										return (
											<div
												key={`${item.type}-${item.courseId}-${item.lessonId ?? ""}-${item.at}`}
												className="flex items-start gap-3"
											>
												<div className={cn("mt-0.5 rounded-lg p-2", meta.bg)}>
													<meta.icon className={cn("size-4", meta.color)} />
												</div>
												<div className="flex flex-1 flex-col">
													<span className="text-sm">
														{meta.label}{" "}
														<span className="font-medium">
															{item.courseTitle}
														</span>
													</span>
													{secondary && (
														<span className="text-xs text-muted-foreground">
															{secondary}
														</span>
													)}
												</div>
												<span className="shrink-0 text-xs text-muted-foreground">
													{formatDistanceToNow(new Date(item.at), {
														addSuffix: true,
													})}
												</span>
											</div>
										);
									})}
								</div>
							)}
						</TabsContent>

						<TabsContent value="resources" className="pt-4">
							<StudentResourcesTab studentId={studentId} courses={courses} />
						</TabsContent>

						<TabsContent value="performance" className="pt-4">
							<StudentPerformanceTab studentId={studentId} courses={courses} />
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}

interface StudentPreviewDialogProps {
	studentId: string;
	title: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function StudentPreviewDialog({
	studentId,
	title,
	open,
	onOpenChange,
}: StudentPreviewDialogProps) {
	return (
		<ViewDialog
			title={title}
			open={open}
			onOpenChange={onOpenChange}
			hideHeader
		>
			<StudentDetailView studentId={studentId} />
		</ViewDialog>
	);
}
