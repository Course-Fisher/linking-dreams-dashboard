"use client";

import {
	CalendarIcon,
	PencilIcon,
	PlayCircleIcon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useUpdateCourseModule } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime, formatTime } from "#/lib/date";

function formatSchedule(module: ICourseModule): string | null {
	if (!module.startTime) return null;
	const start = formatDateTime(module.startTime);
	if (!module.endTime) return start;

	const sameDay =
		new Date(module.startTime).toDateString() ===
		new Date(module.endTime).toDateString();

	return sameDay
		? `${start} - ${formatTime(module.endTime)}`
		: `${start} - ${formatDateTime(module.endTime)}`;
}

export function ModuleHeader({
	courseModule,
	courseId,
}: {
	courseModule: ICourseModule;
	courseId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourseModule(courseId, () =>
		setIsEditOpen(false),
	);

	const schedule = formatSchedule(courseModule);
	const canJoin =
		!!courseModule.joinClassUrl &&
		(courseModule.status === "live" || courseModule.status === "scheduled");

	return (
		<div className="flex shrink-0 flex-col gap-3">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-2">
						<h1 className="text-lg font-bold">{courseModule.title}</h1>
						<ModuleStatusBadge status={courseModule.status} />
						{!courseModule.isPublished && (
							<Badge variant="outline">Unpublished</Badge>
						)}
						{courseModule.price != null && (
							<Badge variant="outline" className="tabular-nums">
								{courseModule.price}
							</Badge>
						)}
					</div>

					{courseModule.description && (
						<p className="mt-1 max-w-prose text-sm text-muted-foreground">
							{courseModule.description}
						</p>
					)}

					<p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
						<CalendarIcon className="size-3.5 shrink-0" aria-hidden />
						{schedule ?? "No schedule set"}
					</p>
				</div>

				<div className="flex shrink-0 items-center gap-2">
					{canJoin && (
						<Button size="sm" asChild>
							<a
								href={courseModule.joinClassUrl}
								target="_blank"
								rel="noreferrer"
							>
								<VideoIcon />
								Join class
							</a>
						</Button>
					)}
					{courseModule.recordedClassUrl && (
						<Button size="sm" variant="outline" asChild>
							<a
								href={courseModule.recordedClassUrl}
								target="_blank"
								rel="noreferrer"
							>
								<PlayCircleIcon />
								Recording
							</a>
						</Button>
					)}
					{canUpdate && (
						<Button
							size="sm"
							variant="outline"
							onClick={() => setIsEditOpen(true)}
						>
							<PencilIcon />
							Edit
						</Button>
					)}
				</div>
			</div>

			<FormDialog
				title="Edit live class"
				description="Update the live class details"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ModuleForm
					initialValues={courseModule}
					onSubmit={(values) =>
						updateMutation.mutate({ id: courseModule.id, data: values })
					}
					isPending={updateMutation.isPending}
					onCancel={() => setIsEditOpen(false)}
				/>
			</FormDialog>
		</div>
	);
}
