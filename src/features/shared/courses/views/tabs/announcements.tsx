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
import { AnnouncementForm } from "#/features/shared/announcements/components/announcement-form";
import {
	useCreateAnnouncement,
	useDeleteAnnouncement,
	useUpdateAnnouncement,
} from "#/features/shared/announcements/mutations";
import { getCourseAnnouncementsOptions } from "#/features/shared/announcements/queries";
import type { IAnnouncement } from "#/features/shared/announcements/types";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";

function CourseAnnouncementItem({
	item,
	courseId,
	isAdmin,
}: {
	item: IAnnouncement;
	courseId: string;
	isAdmin?: boolean;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateAnnouncement(!!isAdmin, courseId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteAnnouncement(!!isAdmin, courseId, () =>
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

export function CourseAnnouncementsTab({
	courseId,
	isAdmin,
}: {
	courseId: string;
	isAdmin?: boolean;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(
		getCourseAnnouncementsOptions(!!isAdmin, courseId),
	);

	const createMutation = useCreateAnnouncement(!!isAdmin, courseId, () =>
		setIsOpen(false),
	);

	return (
		<Card>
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
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data?.data.map((item) => (
							<CourseAnnouncementItem
								key={item.id}
								item={item}
								courseId={courseId}
								isAdmin={isAdmin}
							/>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
