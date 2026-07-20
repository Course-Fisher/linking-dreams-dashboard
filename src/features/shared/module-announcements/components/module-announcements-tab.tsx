"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { InlineSection } from "#/components/shared/inline-section";
import { Button } from "#/components/ui/button";
import { MessageGroup } from "#/components/ui/message";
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
	const { data, isLoading } = useQuery(getModuleAnnouncementsOptions(moduleId));
	const createMutation = useCreateModuleAnnouncement(moduleId, () =>
		setIsOpen(false),
	);
	const announcements = data?.data ?? [];

	const action = canCreate && (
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
		<InlineSection
			title="Announcements"
			description="Manage this live class's announcements."
			action={action}
			isLoading={isLoading}
			isEmpty={announcements.length === 0}
		>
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
		</InlineSection>
	);
}
