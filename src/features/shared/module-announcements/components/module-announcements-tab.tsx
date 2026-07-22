"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { MessageGroup } from "#/components/ui/message";
import {
	AnnouncementsEmptyArt,
	AnnouncementsLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import {
	useCreateModuleAnnouncement,
	useDeleteModuleAnnouncement,
	useUpdateModuleAnnouncement,
} from "../mutations";
import { getModuleAnnouncementsOptions } from "../queries";
import { ModuleAnnouncementForm } from "./module-announcement-form";
import { ModuleAnnouncementItem } from "./module-announcement-item";

export function ModuleAnnouncementsTab({
	moduleId,
	courseId,
}: {
	moduleId: string;
	courseId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleAnnouncementsOptions(moduleId),
	);
	const createMutation = useCreateModuleAnnouncement(moduleId, () =>
		setIsOpen(false),
	);
	const announcements = data?.data ?? [];

	const createDialog = canCreate && (
		<FormDialog
			title="Add announcement"
			description="Post an announcement to this live class."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button size="sm">
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ModuleAnnouncementForm
				courseId={courseId}
				onSubmit={(values) => createMutation.mutate({ ...values, moduleId })}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-3">
			{createDialog && <div className="flex justify-end">{createDialog}</div>}

			<div className="flex min-h-0 flex-1 flex-col">
				{isLoading ? (
					<LoadingState
						art={<AnnouncementsLoadingArt />}
						text="Loading announcements…"
					/>
				) : isError ? (
					<ErrorState
						text="Couldn't load announcements."
						reset={() => refetch()}
					/>
				) : announcements.length === 0 ? (
					<EmptyState
						art={<AnnouncementsEmptyArt />}
						title="No announcements yet"
					/>
				) : (
					<MessageGroup className="gap-3">
						{announcements.map((item) => (
							<ModuleAnnouncementItem
								key={item.id}
								item={item}
								moduleId={moduleId}
								courseId={courseId}
								useUpdateModuleAnnouncement={useUpdateModuleAnnouncement}
								useDeleteModuleAnnouncement={useDeleteModuleAnnouncement}
							/>
						))}
					</MessageGroup>
				)}
			</div>
		</div>
	);
}
