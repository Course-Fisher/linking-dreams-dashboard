"use client";

import { useQuery } from "@tanstack/react-query";
import { EditIcon, MegaphoneIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { AnnouncementsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { TabCard } from "#/components/shared/tab-card";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { AnnouncementForm } from "#/features/instructor/courses/components/announcement-form";
import {
	useCreateAnnouncement,
	useDeleteAnnouncement,
	useUpdateAnnouncement,
} from "#/features/instructor/courses/mutations";
import { getCourseAnnouncementsOptions } from "#/features/instructor/courses/queries";
import type { IAnnouncement } from "#/features/instructor/courses/types";

function CourseAnnouncementItem({
	item,
	courseId,
}: {
	item: IAnnouncement;
	courseId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateAnnouncement(courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteAnnouncement(courseId, () =>
		setIsDeleteOpen(false),
	);

	return (
		<>
			<Item variant={item.isPublished ? "primary" : "muted"}>
				<ItemMedia variant="icon">
					<MegaphoneIcon />
				</ItemMedia>
				<ItemContent>
					<ItemTitle>{item.title}</ItemTitle>
					<ItemDescription>{item.content}</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={() => setIsEditOpen(true)}
					>
						<EditIcon />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={() => setIsDeleteOpen(true)}
					>
						<TrashIcon />
					</Button>
				</ItemActions>
			</Item>

			{isEditOpen && (
				<EditDialog
					title="Edit"
					description="Update the content of the announcement"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<AnnouncementForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
					/>
				</EditDialog>
			)}

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</>
	);
}

export function CourseAnnouncementsTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getCourseAnnouncementsOptions(courseId));
	const createMutation = useCreateAnnouncement(courseId, () =>
		setIsOpen(false),
	);

	const announcements = data?.data ?? [];

	const createDialog = (
		<CreateDialog
			title="Create Announcement"
			description="Create new announcement"
			isOpen={isOpen}
			onOpenChange={setIsOpen}
		>
			<AnnouncementForm
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
			/>
		</CreateDialog>
	);

	return (
		<TabCard
			icon={<MegaphoneIcon className="size-5" />}
			title="Announcements"
			description="Keep students updated on this course."
			action={createDialog}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={announcements.length === 0}
					emptyArt={<AnnouncementsEmptyArt />}
					emptyTitle="No announcements yet"
					emptyDescription="Post an update to keep enrolled students in the loop."
					emptyAction={createDialog}
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{announcements.map((item) => (
							<CourseAnnouncementItem
								key={item.id}
								item={item}
								courseId={courseId}
							/>
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
