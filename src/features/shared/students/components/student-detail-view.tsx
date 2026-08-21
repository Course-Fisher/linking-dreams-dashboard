import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import {
	CircleCheckBig,
	GraduationCap,
	MailIcon,
	PlayCircle,
	Receipt,
	Star,
} from "lucide-react";
import type { ReactNode } from "react";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent, CardHeader } from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { Progress } from "#/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { formatDate, formatRelativeTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

interface IBaseStudentCourse {
	courseId: number;
	courseTitle: string;
	status: string;
	enrolledAt: string;
	pricePaid: string | null;
	lessonsCompleted: number;
	totalLessons: number;
	progressPercent: number;
}

interface IBaseStudentAnalytics {
	totalEnrollments: number;
	activeEnrollments: number;
	completedEnrollments: number;
	cancelledEnrollments: number;
	totalSpent: string;
	lessonsCompleted: number;
	totalWatchedSeconds: number;
	reviewsGiven: number;
	averageRatingGiven: number | null;
	lastActiveAt: string | null;
}

interface IBaseStudentDetail<TCourse extends IBaseStudentCourse> {
	student: {
		name: string;
		email: string;
		image: string | null;
		createdAt: string;
	};
	analytics: IBaseStudentAnalytics;
	courses: TCourse[];
}

type StudentActivityType =
	| "enrollment"
	| "lesson_completed"
	| "lesson_watched"
	| "review"
	| "transaction";

interface IBaseStudentActivityItem {
	type: StudentActivityType;
	at: string;
	courseId: number;
	courseTitle: string;
	status?: string;
	lessonId?: number;
	lessonTitle?: string;
	rating?: number;
	amount?: string;
}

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
	{ icon: typeof GraduationCap; label: string; color: string }
> = {
	enrollment: {
		icon: GraduationCap,
		label: "Enrolled in",
		color: "text-violet-600 dark:text-violet-400",
	},
	lesson_completed: {
		icon: CircleCheckBig,
		label: "Completed a lesson in",
		color: "text-emerald-600 dark:text-emerald-400",
	},
	lesson_watched: {
		icon: PlayCircle,
		label: "Watched a lesson in",
		color: "text-blue-600 dark:text-blue-400",
	},
	review: {
		icon: Star,
		label: "Reviewed",
		color: "text-amber-600 dark:text-amber-400",
	},
	transaction: {
		icon: Receipt,
		label: "Payment for",
		color: "text-green-600 dark:text-green-400",
	},
};

function activitySecondary(item: IBaseStudentActivityItem) {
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

function Stat({
	label,
	value,
	hint,
}: {
	label: string;
	value: string | number;
	hint?: string;
}) {
	return (
		<div className="flex flex-col">
			<span className="text-xs text-muted-foreground">{label}</span>
			<span className="text-xl font-semibold tabular-nums">{value}</span>
			{hint ? (
				<span className="text-xs text-muted-foreground">{hint}</span>
			) : null}
		</div>
	);
}

interface ExtraTab {
	value: string;
	label: string;
	content: ReactNode;
}

// biome-ignore lint/suspicious/noExplicitAny: see above.
type AnyKeyedOptions<TData> = UseQueryOptions<TData, Error, TData, any>;

interface StudentDetailViewProps<
	TCourse extends IBaseStudentCourse,
	TDetail extends IBaseStudentDetail<TCourse>,
> {
	detailOptions: AnyKeyedOptions<TDetail>;
	activityOptions: AnyKeyedOptions<{ data: IBaseStudentActivityItem[] }>;
	emptyCoursesDescription: string;
	renderCourseTitleExtra?: (course: TCourse) => ReactNode;
	renderCourseMetaExtra?: (course: TCourse) => ReactNode;
	extraTabs?: ExtraTab[];
	headerAction?: ReactNode;
}

export function StudentDetailView<
	TCourse extends IBaseStudentCourse,
	TDetail extends IBaseStudentDetail<TCourse>,
>({
	detailOptions,
	activityOptions,
	emptyCoursesDescription,
	renderCourseTitleExtra,
	renderCourseMetaExtra,
	extraTabs = [],
	headerAction,
}: StudentDetailViewProps<TCourse, TDetail>) {
	const detailQuery = useQuery(detailOptions);
	const activityQuery = useQuery(activityOptions);

	if (detailQuery.isLoading)
		return <LoadingState art={<StudentsEmptyArt />} text="Loading student…" />;
	if (detailQuery.isError || !detailQuery.data)
		return (
			<ErrorState text="We couldn't load this student. Please try again." />
		);

	const { student, analytics, courses } = detailQuery.data;
	const activity = activityQuery.data?.data ?? [];

	const stats: { label: string; value: string | number; hint?: string }[] = [
		{
			label: "Enrollments",
			value: analytics.totalEnrollments,
			hint: `${analytics.activeEnrollments} active`,
		},
		{
			label: "Completed",
			value: analytics.completedEnrollments,
			hint: `${analytics.cancelledEnrollments} cancelled`,
		},
		{
			label: "Total Spent",
			value: formatMoney(analytics.totalSpent ?? 0),
		},
		{
			label: "Lessons",
			value: analytics.lessonsCompleted,
			hint: `${formatWatchTime(analytics.totalWatchedSeconds)} watched`,
		},
		{
			label: "Reviews",
			value: analytics.reviewsGiven,
			hint:
				analytics.averageRatingGiven != null
					? `Avg ${analytics.averageRatingGiven}/5`
					: undefined,
		},
		{
			label: "Last Active",
			value: formatRelativeTime(analytics.lastActiveAt, "Never"),
		},
	];

	return (
		<div className="h-full min-h-0 py-4">
			<Card className="h-full min-h-0">
				<Tabs
					defaultValue="courses"
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<CardHeader className="flex flex-col gap-4 border-b">
						<div className="flex items-center gap-4">
							<Avatar className="size-14 shrink-0">
								<AvatarImage
									src={student.image ?? undefined}
									alt={student.name}
								/>
								<AvatarFallback className="text-lg font-bold uppercase">
									{student.name.charAt(0)}
								</AvatarFallback>
							</Avatar>
							<div className="flex flex-col gap-1">
								<h2 className="font-heading text-xl font-bold leading-tight">
									{student.name}
								</h2>
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
									<span className="flex items-center gap-1">
										<MailIcon className="size-3.5" />
										{student.email}
									</span>
									{student.createdAt ? (
										<>
											<span className="text-foreground/30">|</span>
											<span>Joined {formatDate(student.createdAt)}</span>
										</>
									) : null}
								</div>
							</div>
							{headerAction ? (
								<div className="ml-auto shrink-0">{headerAction}</div>
							) : null}
						</div>

						<div className="flex flex-wrap gap-x-8 gap-y-3">
							{stats.map((stat) => (
								<Stat key={stat.label} {...stat} />
							))}
						</div>

						<TabsList>
							<TabsTrigger value="courses">
								Courses ({courses.length})
							</TabsTrigger>
							<TabsTrigger value="activity">Activity</TabsTrigger>
							{extraTabs.map((t) => (
								<TabsTrigger key={t.value} value={t.value}>
									{t.label}
								</TabsTrigger>
							))}
						</TabsList>
					</CardHeader>

					<CardContent className="min-h-0 flex-1 overflow-y-auto py-4">
						<TabsContent value="courses" className="mt-0">
							{courses.length === 0 ? (
								<Empty>
									<EmptyTitle>No enrollments</EmptyTitle>
									<EmptyDescription>{emptyCoursesDescription}</EmptyDescription>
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
													{renderCourseTitleExtra?.(course)}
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
												<span className="w-28 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
													{course.lessonsCompleted}/{course.totalLessons}{" "}
													lessons ({course.progressPercent}%)
												</span>
											</div>
											<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
												<span>Enrolled {formatDate(course.enrolledAt)}</span>
												{course.pricePaid ? (
													<>
														<span className="text-foreground/30">|</span>
														<span>Paid {course.pricePaid}</span>
													</>
												) : null}
												{renderCourseMetaExtra?.(course)}
											</div>
										</div>
									))}
								</div>
							)}
						</TabsContent>

						<TabsContent value="activity" className="mt-0">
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
												<meta.icon
													className={cn("mt-0.5 size-4 shrink-0", meta.color)}
												/>
												<div className="flex flex-1 flex-col">
													<span className="text-sm">
														{meta.label}{" "}
														<span className="font-medium">
															{item.courseTitle}
														</span>
													</span>
													{secondary ? (
														<span className="text-xs text-muted-foreground">
															{secondary}
														</span>
													) : null}
												</div>
												<span className="shrink-0 text-xs text-muted-foreground">
													{formatRelativeTime(item.at)}
												</span>
											</div>
										);
									})}
								</div>
							)}
						</TabsContent>

						{extraTabs.map((t) => (
							<TabsContent key={t.value} value={t.value} className="mt-0">
								{t.content}
							</TabsContent>
						))}
					</CardContent>
				</Tabs>
			</Card>
		</div>
	);
}
