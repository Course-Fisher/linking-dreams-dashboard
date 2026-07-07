"use client";

import { useQuery } from "@tanstack/react-query";
import {
	EditIcon,
	EyeIcon,
	EyeOffIcon,
	MegaphoneIcon,
	PlusIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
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
import { AnnouncementsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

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
						aria-label={item.isPublished ? "Unpublish" : "Publish"}
						disabled={updateMutation.isPending}
						onClick={() =>
							updateMutation.mutate({
								id: item.id,
								data: { isPublished: !item.isPublished },
							})
						}
					>
						{item.isPublished ? <EyeOffIcon /> : <EyeIcon />}
					</Button>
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

			<Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
				<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
					<DialogHeader className="sr-only">
						<DialogTitle>Edit Announcement</DialogTitle>
						<DialogDescription>
							Update the content of the announcement
						</DialogDescription>
					</DialogHeader>
					<AnnouncementForm
						initialValues={item}
						onSubmit={(values) =>
							updateMutation.mutate({ id: item.id, data: values })
						}
						isPending={updateMutation.isPending}
						onCancel={() => setIsEditOpen(false)}
					/>
				</DialogContent>
			</Dialog>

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
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Create
				</Button>
			</DialogTrigger>
			<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Create Announcement</DialogTitle>
					<DialogDescription>Create new announcement</DialogDescription>
				</DialogHeader>
				<AnnouncementForm
					courseId={courseId}
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);

	return (
		<ListCard
			icon={<MegaphoneIcon className="size-5" />}
			title="Announcements"
			description="Keep students updated on this course."
			action={createDialog}
			isLoading={isLoading}
			isEmpty={announcements.length === 0}
			loading={
				<LoadingState
					art={<AnnouncementsEmptyArt />}
					text="Loading announcements…"
				/>
			}
			empty={
				<EmptyState
					art={<AnnouncementsEmptyArt />}
					title="No announcements yet"
				/>
			}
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
		</ListCard>
	);
}
