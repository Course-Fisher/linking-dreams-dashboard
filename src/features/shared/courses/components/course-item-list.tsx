import { Link } from "@tanstack/react-router";
import { ClockIcon, EditIcon, TrashIcon } from "lucide-react";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { classClock } from "#/features/shared/course-modules/class-time";
import { CourseReadinessBadge } from "#/features/shared/courses/components/readiness-badge";
import {
	type CourseRunStatus,
	courseRunStatus,
	RUN_STATUS_LABEL,
} from "#/features/shared/courses/run-status";
import type { ICourse } from "#/features/shared/courses/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

type EditRoute =
	| "/instructor/courses/$courseId/edit"
	| "/admin/courses/$courseId/edit";

type DetailsRoute =
	| "/instructor/courses/$courseId"
	| "/admin/courses/$courseId";

function courseGradient(course: ICourse) {
	if (course.status === "rejected")
		return "from-red-50 to-red-200 dark:from-red-950 dark:to-red-900";
	if (course.status === "pending")
		return "from-amber-50 to-amber-200 dark:from-amber-950 dark:to-amber-900";
	if (course.isPublished || course.status === "reviewed")
		return "from-emerald-50 to-emerald-200 dark:from-emerald-950 dark:to-emerald-900";
	return "from-zinc-50 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700";
}

const RUN_GRADIENT: Record<CourseRunStatus, string> = {
	upcoming:
		"from-orange-50 to-orange-200 dark:from-orange-950 dark:to-orange-900",
	live: "from-pink-50 to-pink-200 dark:from-pink-950 dark:to-pink-900",
	completed:
		"from-emerald-50 to-emerald-200 dark:from-emerald-950 dark:to-emerald-900",
};

const REVIEW_LABEL: Partial<Record<ICourse["status"], string>> = {
	draft: "Draft",
	pending: "Pending review",
	rejected: "Rejected",
};

export function classHoursLabel(
	course: Pick<ICourse, "startHour" | "endHour">,
) {
	const start = classClock(course.startHour);
	const end = classClock(course.endHour);
	if (!start) return null;
	return end ? `${start} - ${end}` : start;
}

function CourseCard({
	course,
	detailsRoute,
	editRoute,
	onDelete,
	canUpdate,
	canDelete,
	showReadiness,
	colorByRun,
}: {
	course: ICourse;
	detailsRoute: DetailsRoute;
	editRoute: EditRoute;
	onDelete: (id: string) => void;
	canUpdate: boolean;
	canDelete: boolean;
	showReadiness: boolean;
	colorByRun: boolean;
}) {
	const run = courseRunStatus(course);
	const hours = classHoursLabel(course);
	const reviewLabel = REVIEW_LABEL[course.status];

	return (
		<Item
			variant="outline"
			className={cn(
				"bg-gradient-to-br",
				colorByRun ? RUN_GRADIENT[run] : courseGradient(course),
			)}
		>
			<ItemMedia variant="image">
				{course.thumbnail ? (
					<img
						src={course.thumbnail}
						alt={course.title}
						className="h-full w-full object-cover"
					/>
				) : (
					<ImagePlaceholderArt className="w-full" />
				)}
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					<Link
						to={detailsRoute}
						params={{ courseId: course.id }}
						className="hover:underline"
					>
						{course.title}
					</Link>
				</ItemTitle>
				<ItemDescription>
					{course.teacher ? course.teacher.name : "Instructor"}
					{course.category && ` · ${course.category.title}`}
					{" · "}
					{course.isFree ? "Free" : formatMoney(course.price)}
				</ItemDescription>
				{colorByRun && (
					<div className="flex flex-wrap items-center gap-1.5">
						<Badge variant="secondary">{RUN_STATUS_LABEL[run]}</Badge>
						{hours && (
							<Badge variant="outline" className="bg-background/70">
								<ClockIcon />
								{hours}
							</Badge>
						)}
						{reviewLabel && <Badge variant="outline">{reviewLabel}</Badge>}
					</div>
				)}
			</ItemContent>
			<ItemActions>
				{showReadiness && <CourseReadinessBadge course={course} />}
				{canUpdate && (
					<Tooltip>
						<TooltipTrigger asChild>
							<Button variant="ghost" size="icon-sm" asChild>
								<Link
									to={editRoute}
									params={{ courseId: course.id }}
									aria-label={`Edit ${course.title}`}
								>
									<EditIcon />
								</Link>
							</Button>
						</TooltipTrigger>
						<TooltipContent>Edit {course.title}</TooltipContent>
					</Tooltip>
				)}
				{canDelete && (
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="ghost"
								size="icon-sm"
								className="text-destructive"
								aria-label={`Delete ${course.title}`}
								onClick={() => onDelete(course.id)}
							>
								<TrashIcon />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Delete {course.title}</TooltipContent>
					</Tooltip>
				)}
			</ItemActions>
		</Item>
	);
}

interface CourseItemListProps {
	courses: ICourse[];
	detailsRoute: DetailsRoute;
	editRoute: EditRoute;
	onDelete: (id: string) => void;
	canUpdate?: boolean;
	canDelete?: boolean;
	showReadiness?: boolean;
	colorByRun?: boolean;
}

export function CourseItemList({
	courses,
	detailsRoute,
	editRoute,
	onDelete,
	canUpdate = true,
	canDelete = true,
	showReadiness = false,
	colorByRun = false,
}: CourseItemListProps) {
	return (
		<ItemGroup>
			{courses.map((course) => (
				<CourseCard
					key={course.id}
					course={course}
					detailsRoute={detailsRoute}
					editRoute={editRoute}
					onDelete={onDelete}
					canUpdate={canUpdate}
					canDelete={canDelete}
					showReadiness={showReadiness}
					colorByRun={colorByRun}
				/>
			))}
		</ItemGroup>
	);
}
