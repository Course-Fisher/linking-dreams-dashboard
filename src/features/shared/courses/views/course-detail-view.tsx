"use client";

import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ImageIcon, SquarePenIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { CertificateDesignView } from "#/features/shared/certificates/views";
import {
	CourseChatPanel,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import { ModuleMatrix } from "#/features/shared/course-modules/components/module-matrix";
import {
	COURSE_TYPE_LABEL,
	formatCourseDuration,
} from "#/features/shared/courses/constants";
import type { ICourse } from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

interface CourseDetailViewProps<CourseKey extends QueryKey> {
	courseId: string;
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	editTo:
		| "/admin/courses/$courseId/edit"
		| "/instructor/courses/$courseId/edit";
	previewAction?: ReactNode;
	curriculum: ReactNode;
	modules: ReactNode;
}

const LEVEL_LABEL: Record<string, string> = {
	beginner: "Beginner",
	intermediate: "Intermediate",
	advanced: "Advanced",
};

const TYPE_LABEL = COURSE_TYPE_LABEL as Record<string, string>;

const STATUS_VARIANT: Record<
	string,
	"success" | "warning" | "info" | "neutral"
> = {
	draft: "neutral",
	pending: "warning",
	reviewed: "info",
	rejected: "destructive" as never,
};

function MetaRow({ items }: { items: (string | null | undefined)[] }) {
	const shown = items.filter(Boolean) as string[];
	if (shown.length === 0) return null;

	return (
		<p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-xs">
			{shown.map((item, i) => (
				<span key={item} className="flex items-center gap-2">
					{i > 0 && <span aria-hidden="true">·</span>}
					{item}
				</span>
			))}
		</p>
	);
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex items-baseline justify-between gap-4 py-2">
			<dt className="shrink-0 text-muted-foreground text-xs">{label}</dt>
			<dd className="min-w-0 text-right text-xs">{value}</dd>
		</div>
	);
}

function toLines(body?: string) {
	return (body ?? "")
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);
}

function Paragraphs({ body }: { body?: string }) {
	const lines = toLines(body);
	if (lines.length === 0) return null;

	return (
		<div className="flex max-w-[70ch] flex-col gap-2">
			{lines.map((line) => (
				<p key={line} className="text-xs/relaxed">
					{line}
				</p>
			))}
		</div>
	);
}

function Points({ title, body }: { title: string; body?: string }) {
	const lines = toLines(body);
	if (lines.length === 0) return null;

	return (
		<section className="flex flex-col gap-2">
			<h3 className="font-bold text-sm tracking-[-0.02em]">{title}</h3>
			<ul className="flex max-w-[70ch] flex-col gap-1.5">
				{lines.map((line) => (
					<li
						key={line}
						className="flex gap-2 text-muted-foreground text-xs/relaxed"
					>
						<span aria-hidden="true" className="text-primary">
							·
						</span>
						<span className="min-w-0">{line.replace(/^[-•*]\s*/, "")}</span>
					</li>
				))}
			</ul>
		</section>
	);
}

export function CourseDetailView<CourseKey extends QueryKey>({
	courseId,
	courseOptions,
	editTo,
	previewAction,
	curriculum,
	modules,
}: CourseDetailViewProps<CourseKey>) {
	const { data: course, isLoading } = useQuery(courseOptions);
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	const unreadCount = unread?.unreadCount ?? 0;
	const price = course?.isFree
		? "Free"
		: formatMoney(course?.discountedPrice || course?.price);
	const struck =
		!course?.isFree &&
		course?.discountedPrice &&
		course.discountedPrice !== course.price
			? formatMoney(course.price)
			: null;
	const schedule =
		course?.startHour && course?.endHour
			? `${course.startHour.slice(0, 5)}-${course.endHour.slice(0, 5)}`
			: null;

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4">
			<header className="flex flex-col gap-4 sm:flex-row sm:items-start">
				<div className="flex items-start gap-3 sm:contents">
					<div className="aspect-video w-28 shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-56">
						{course?.thumbnail ? (
							<img
								src={course.thumbnail}
								alt=""
								className="size-full object-cover"
							/>
						) : (
							<div className="flex size-full items-center justify-center text-muted-foreground">
								<ImageIcon className="size-6" />
							</div>
						)}
					</div>

					<div className="flex min-w-0 flex-1 flex-col gap-2">
						{isLoading ? (
							<Skeleton className="h-7 w-72" />
						) : (
							<h1 className="font-bold text-xl tracking-[-0.02em] break-words sm:text-2xl">
								{course?.title ?? "Course"}
							</h1>
						)}

						{course?.subtitle && (
							<p className="max-w-[70ch] text-muted-foreground text-xs/relaxed">
								{course.subtitle}
							</p>
						)}

						{course && (
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant={course.isPublished ? "success" : "neutral"}>
									{course.isPublished ? "Published" : "Draft"}
								</Badge>
								{!course.isPublished && course.status !== "draft" && (
									<Badge variant={STATUS_VARIANT[course.status] ?? "neutral"}>
										{course.status === "pending"
											? "In review"
											: course.status === "reviewed"
												? "Reviewed"
												: "Rejected"}
									</Badge>
								)}
								{course.isFeatured && <Badge variant="info">Featured</Badge>}
								{course.category && (
									<Badge variant="neutral">{course.category.title}</Badge>
								)}
							</div>
						)}

						{course && (
							<MetaRow
								items={[
									course.level ? LEVEL_LABEL[course.level] : null,
									course.type ? TYPE_LABEL[course.type] : null,
									course.language,
									`${course.sectionsCount ?? 0} sections`,
									`Updated ${formatDate(course.updatedAt ?? course.createdAt)}`,
								]}
							/>
						)}

						<div className="mt-1 flex flex-wrap items-baseline gap-2">
							<span className="text-muted-foreground text-xs">Price</span>
							<span className="font-bold text-lg tabular-nums tracking-[-0.02em]">
								{price}
							</span>
							{struck && (
								<span className="text-muted-foreground text-xs line-through tabular-nums">
									{struck}
								</span>
							)}
						</div>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2 sm:shrink-0">
					{previewAction}
					<Button asChild>
						<Link to={editTo} params={{ courseId }}>
							<SquarePenIcon />
							Open builder
						</Link>
					</Button>
				</div>
			</header>

			<Tabs
				defaultValue="overview"
				className="flex min-h-0 flex-1 flex-col gap-4"
			>
				<TabsList className="justify-start">
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="curriculum">Curriculum</TabsTrigger>
					<TabsTrigger value="modules">Modules</TabsTrigger>
					<TabsTrigger value="insights">Insights</TabsTrigger>
					<TabsTrigger value="certificate">Certificate</TabsTrigger>
					<TabsTrigger value="chat" className="gap-1.5">
						Group chat
						{unreadCount > 0 && (
							<span className="badge-info rounded-sm px-1 py-px font-medium text-xs tabular-nums">
								{unreadCount}
							</span>
						)}
					</TabsTrigger>
				</TabsList>

				<TabsContent
					value="overview"
					className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"
				>
					<ListCard
						title="About this course"
						description="What students see on the course page."
					>
						<div className="flex flex-col gap-6 py-2">
							{course?.description ||
							course?.whatYouWillLearn ||
							course?.requirements ? (
								<>
									<Paragraphs body={course?.description} />
									<Points
										title="What students will learn"
										body={course?.whatYouWillLearn}
									/>
									<Points title="Requirements" body={course?.requirements} />
								</>
							) : (
								<p className="text-muted-foreground text-xs">
									Nothing written yet, add it in the builder.
								</p>
							)}
						</div>
					</ListCard>

					<ListCard title="Details">
						<dl className="flex flex-col divide-y py-1">
							<DetailRow
								label="Instructor"
								value={course?.teacher?.name ?? "-"}
							/>
							<DetailRow
								label="Category"
								value={course?.category?.title ?? "-"}
							/>
							<DetailRow
								label="Level"
								value={course?.level ? LEVEL_LABEL[course.level] : "-"}
							/>
							<DetailRow
								label="Delivery"
								value={course?.type ? TYPE_LABEL[course.type] : "-"}
							/>
							<DetailRow label="Language" value={course?.language ?? "-"} />
							<DetailRow
								label="Runs"
								value={
									course?.startTime
										? `${formatDate(course.startTime)} - ${formatDate(course.endTime)}`
										: "-"
								}
							/>
							<DetailRow
								label="Duration"
								value={
									formatCourseDuration(
										course?.durationValue,
										course?.durationUnit,
									) ?? "-"
								}
							/>
							<DetailRow label="Class hours" value={schedule ?? "-"} />
							<DetailRow
								label="Revenue split"
								value={
									course?.splitPercentage
										? `${course.splitPercentage}% instructor`
										: "-"
								}
							/>
							<DetailRow
								label="Certificate"
								value={course?.hasCertificate ? "Issued" : "None"}
							/>
							<DetailRow
								label="Created"
								value={formatDate(course?.createdAt)}
							/>
						</dl>
					</ListCard>
				</TabsContent>

				<TabsContent
					value="curriculum"
					className={cn("flex min-h-0 flex-1 flex-col")}
				>
					{curriculum}
				</TabsContent>

				<TabsContent value="modules" className="flex min-h-0 flex-1 flex-col">
					{modules}
				</TabsContent>

				<TabsContent value="insights" className="flex min-h-0 flex-1 flex-col">
					<ModuleMatrix courseId={courseId} />
				</TabsContent>

				<TabsContent
					value="certificate"
					className="flex min-h-0 flex-1 flex-col"
				>
					<CertificateDesignView courseId={courseId} />
				</TabsContent>

				<TabsContent value="chat" className="flex min-h-0 flex-1 flex-col">
					<ListCard
						title="Group chat"
						description="One room for the whole cohort, the instructor and everyone enrolled."
						scrollBody={false}
					>
						<div className="flex min-h-80 flex-1 flex-col py-2">
							<CourseChatPanel courseId={courseId} canManage />
						</div>
					</ListCard>
				</TabsContent>
			</Tabs>
		</div>
	);
}
