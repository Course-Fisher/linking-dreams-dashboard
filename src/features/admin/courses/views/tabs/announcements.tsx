"use client";

import { useQuery } from "@tanstack/react-query";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";
import { AnnouncementForm } from "#/features/admin/announcements/components/announcement-form";
import {
	useCreateAnnouncement,
	useDeleteAnnouncement,
	useUpdateAnnouncement,
} from "#/features/admin/announcements/mutations";
import { getCourseAnnouncementsOptions } from "#/features/admin/announcements/queries";
import type { IAnnouncement } from "#/features/admin/announcements/types";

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
					<GripVerticalIcon />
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

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Course Announcements</CardTitle>
				<CardDescription>Manage announcements</CardDescription>
				<CardAction>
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
				</CardAction>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
							{data?.data.map((item) => (
								<CourseAnnouncementItem
									key={item.id}
									item={item}
									courseId={courseId}
								/>
							))}
						</div>
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
