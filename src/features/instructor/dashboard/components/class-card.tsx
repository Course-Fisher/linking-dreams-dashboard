import { Link } from "@tanstack/react-router";
import {
	CalendarClockIcon,
	CircleAlertIcon,
	ExternalLinkIcon,
	UsersIcon,
	VideoIcon,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { formatDate, formatTime } from "#/lib/date";
import { cn, externalUrl } from "#/lib/utils";
import type { IInstructorClass } from "../types";
import { useClassLifecycle } from "../use-class-lifecycle";

function formatWhen(item: IInstructorClass) {
	if (!item.liveStartedAt) return "No time set";

	const start = new Date(item.liveStartedAt);
	const today = new Date();
	const isToday = start.toDateString() === today.toDateString();
	const day = isToday ? "Today" : formatDate(item.liveStartedAt);
	const window = item.liveEndedAt
		? `${formatTime(item.liveStartedAt)} - ${formatTime(item.liveEndedAt)}`
		: formatTime(item.liveStartedAt);

	return `${day} · ${window}`;
}

interface ClassCardProps {
	item: IInstructorClass;
	emphasis?: boolean;
}

export function ClassCard({ item, emphasis = false }: ClassCardProps) {
	const { action, run, isPending } = useClassLifecycle(item);
	const hasJoinUrl = !!item.joinClassUrl;

	return (
		<div
			className={cn(
				"flex flex-col gap-3 rounded-lg border p-4 transition-colors",
				emphasis
					? "border-primary/50 bg-primary/5"
					: "bg-card hover:border-foreground/20",
			)}
		>
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<Link
						to="/instructor/courses/$courseId/modules/$moduleId"
						params={{ courseId: item.courseId, moduleId: item.id }}
						className="font-medium text-sm hover:underline"
					>
						{item.title}
					</Link>
					<p className="truncate text-muted-foreground text-xs">
						{item.courseTitle}
					</p>
				</div>
				<ModuleStatusBadge status={item.status} />
			</div>

			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground text-xs">
				<span className="inline-flex items-center gap-1.5">
					<CalendarClockIcon className="size-3.5" />
					{formatWhen(item)}
				</span>
				<span className="inline-flex items-center gap-1.5">
					<UsersIcon className="size-3.5" />
					{item.attendanceMarked} marked
				</span>
				{!item.isPublished && <Badge variant="neutral">Unpublished</Badge>}
			</div>

			{item.status === "cancelled" && item.cancellationReason && (
				<p className="inline-flex items-start gap-1.5 text-danger-soft-foreground text-xs">
					<CircleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
					{item.cancellationReason}
				</p>
			)}

			<div className="flex flex-wrap items-center gap-2">
				{hasJoinUrl &&
					(item.status === "live" ? (
						<Button
							asChild
							size="sm"
							variant={emphasis ? "default" : "outline"}
						>
							<a
								href={externalUrl(item.joinClassUrl)}
								target="_blank"
								rel="noreferrer noopener"
							>
								<VideoIcon /> Join class
							</a>
						</Button>
					) : (
						<Button
							size="sm"
							variant="outline"
							disabled
							title="Start the class to enable joining"
						>
							<VideoIcon /> Join class
						</Button>
					))}
				{action && (
					<Button
						size="sm"
						variant={hasJoinUrl ? "outline" : "default"}
						onClick={run}
						disabled={isPending}
					>
						{action.label}
					</Button>
				)}
				<Button asChild size="sm" variant="ghost">
					<Link
						to="/instructor/courses/$courseId/modules/$moduleId"
						params={{ courseId: item.courseId, moduleId: item.id }}
					>
						Open <ExternalLinkIcon />
					</Link>
				</Button>
			</div>
		</div>
	);
}
