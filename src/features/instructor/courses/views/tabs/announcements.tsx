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
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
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
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";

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
					<div className="flex items-center gap-2">
						<ItemTitle>{item.title}</ItemTitle>
						<SectionBadge
							courseId={courseId}
							sectionId={item.sectionId}
							scope={item.scope}
						/>
					</div>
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

			<FormDialog
				title="Edit Announcement"
				description="Update the content of the announcement"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<AnnouncementForm
					courseId={courseId}
					initialValues={item}
					onSubmit={(values) =>
						updateMutation.mutate({ id: item.id, data: values })
					}
					isPending={updateMutation.isPending}
					onCancel={() => setIsEditOpen(false)}
				/>
			</FormDialog>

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
	const [sectionFilter, setSectionFilter] = useState(ALL_SECTIONS_VALUE);
	const { data, isLoading } = useQuery(
		getCourseAnnouncementsOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const createMutation = useCreateAnnouncement(courseId, () =>
		setIsOpen(false),
	);

	const announcements = data?.data ?? [];

	const actions = (
		<div className="flex items-center gap-2">
			<SectionFilter
				courseId={courseId}
				value={sectionFilter}
				onValueChange={setSectionFilter}
			/>
			<FormDialog
				title="Create Announcement"
				description="Create new announcement"
				open={isOpen}
				onOpenChange={setIsOpen}
				trigger={
					<Button>
						<PlusIcon />
						Create
					</Button>
				}
			>
				<AnnouncementForm
					courseId={courseId}
					enableStudentTargeting
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</FormDialog>
		</div>
	);

	return (
		<ListCard
			icon={<MegaphoneIcon className="size-5" />}
			title="Announcements"
			description="Keep students updated on this course."
			action={actions}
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
