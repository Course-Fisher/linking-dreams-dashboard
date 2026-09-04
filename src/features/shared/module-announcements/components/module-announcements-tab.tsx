"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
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
	cardClassName,
}: {
	moduleId: string;
	courseId: string;
	cardClassName?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleAnnouncementsOptions(moduleId),
	);
	const createMutation = useCreateModuleAnnouncement(moduleId, () =>
		setIsOpen(false),
	);
	const announcements = data ?? [];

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
		<ListCard
			cardClassName={cardClassName}
			title="Announcements"
			action={createDialog}
			isLoading={isLoading}
			isError={isError}
			isEmpty={announcements.length === 0}
			loading={
				<LoadingState
					art={<AnnouncementsLoadingArt />}
					text="Loading announcements…"
				/>
			}
			error={
				<ErrorState
					text="Couldn't load announcements."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState
					art={<AnnouncementsEmptyArt />}
					title="No announcements yet"
				/>
			}
		>
			<div className="flex flex-col gap-3">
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
			</div>
		</ListCard>
	);
}
