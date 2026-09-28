"use client";

import {
	CalendarIcon,
	PencilIcon,
	PlayCircleIcon,
	PlayIcon,
	SquareIcon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { SLOT_BADGE } from "#/features/shared/course-modules/components/module-item";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useUpdateCourseModule } from "#/features/shared/course-modules/mutations";
import {
	type ICourseModule,
	isSlotType,
	type ModuleType,
} from "#/features/shared/course-modules/types";
import {
	formatModuleLiveWindow,
	moduleLifecycleAction,
} from "#/features/shared/course-modules/utils";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { externalUrl } from "#/lib/utils";

export function ModuleHeaderMeta({
	courseModule,
}: {
	courseModule: ICourseModule;
}) {
	const liveWindow = formatModuleLiveWindow(courseModule);

	return (
		<div className="flex flex-col gap-1.5">
			<div className="flex flex-wrap items-center gap-2">
				<ModuleStatusBadge status={courseModule.status} />
				{!courseModule.isPublished && <Badge variant="neutral">Draft</Badge>}
				{courseModule.price != null && (
					<Badge variant="outline" className="tabular-nums">
						{courseModule.price}
					</Badge>
				)}
				{isSlotType(courseModule.type) && (
					<Badge
						variant={
							SLOT_BADGE[courseModule.type as Exclude<ModuleType, "regular">]
								.variant
						}
					>
						{
							SLOT_BADGE[courseModule.type as Exclude<ModuleType, "regular">]
								.label
						}
					</Badge>
				)}
			</div>

			{liveWindow && (
				<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
					<CalendarIcon className="size-3.5 shrink-0" aria-hidden />
					{liveWindow}
				</p>
			)}
		</div>
	);
}

export function ModuleHeaderActions({
	courseModule,
	courseId,
}: {
	courseModule: ICourseModule;
	courseId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");
	const statusMutation = useUpdateCourseModule(courseId);

	const lifecycle = moduleLifecycleAction(courseModule);
	const canJoin =
		!!courseModule.joinClassUrl &&
		(courseModule.status === "live" ||
			courseModule.status === "scheduled" ||
			courseModule.status === "upcoming");

	return (
		<div className="flex shrink-0 flex-wrap items-center gap-2">
			{canUpdate && lifecycle && (
				<Button
					size="sm"
					variant="outline"
					onClick={() =>
						statusMutation.mutate({
							id: courseModule.id,
							data: { status: lifecycle.next },
						})
					}
					disabled={statusMutation.isPending}
				>
					{statusMutation.isPending ? (
						<Spinner />
					) : lifecycle.next === "live" ? (
						<PlayIcon className="text-success" />
					) : (
						<SquareIcon />
					)}
					{lifecycle.label}
				</Button>
			)}
			{canJoin && (
				<Button size="sm" asChild>
					<a
						href={externalUrl(courseModule.joinClassUrl)}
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
						href={externalUrl(courseModule.recordedClassUrl)}
						target="_blank"
						rel="noreferrer"
					>
						<PlayCircleIcon />
						Recording
					</a>
				</Button>
			)}
			{canUpdate && (
				<Button size="sm" variant="outline" onClick={() => setIsEditOpen(true)}>
					<PencilIcon />
					Edit
				</Button>
			)}

			<FormDialog
				title="Edit live class"
				description="Update the live class details"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ModuleForm
					courseId={courseId}
					initialValues={courseModule}
					onCancel={() => setIsEditOpen(false)}
					onSuccess={() => setIsEditOpen(false)}
				/>
			</FormDialog>
		</div>
	);
}
