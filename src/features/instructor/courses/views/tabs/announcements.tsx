"use client";

import { useQuery } from "@tanstack/react-query";
import { EditIcon, MegaphoneIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { RichTextContent } from "#/components/tiptap";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageGroup,
	MessageHeader,
} from "#/components/ui/message";
import { AnnouncementForm } from "#/features/instructor/courses/components/announcement-form";
import {
	useCreateAnnouncement,
	useCreateSectionAnnouncement,
	useDeleteAnnouncement,
	useUpdateAnnouncement,
} from "#/features/instructor/courses/mutations";
import {
	getCourseAnnouncementsOptions,
	getSectionAnnouncementsOptions,
} from "#/features/instructor/courses/queries";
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
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<MegaphoneIcon className="size-3" />
						<span>{item.title}</span>
						<SectionBadge
							courseId={courseId}
							sectionId={item.sectionId}
							lessonId={item.lessonId}
							scope={item.scope}
						/>
					</MessageHeader>
					<Bubble variant={item.isPublished ? "default" : "muted"}>
						<BubbleContent>
							<RichTextContent html={item.content} />
						</BubbleContent>
					</Bubble>
					<MessageFooter className="gap-1">
						<PublishToggleButton
							isPublished={item.isPublished}
							size="xs"
							disabled={updateMutation.isPending}
							onClick={() =>
								updateMutation.mutate({
									id: item.id,
									data: { isPublished: !item.isPublished },
								})
							}
						/>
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
					</MessageFooter>
				</MessageContent>
			</Message>

			<FormDialog
				title="Edit announcement"
				description="Update the content of the announcement"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<AnnouncementForm
					courseId={courseId}
					enableStudentTargeting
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

export function CourseAnnouncementsTab({
	courseId,
	sectionId,
}: {
	courseId: string;
	/** Pin to a single section's announcements — e.g. from its detail view.
	 * Hides the section filter and defaults new announcements to this section. */
	sectionId?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const [sectionFilter, setSectionFilter] = useState(
		sectionId ?? ALL_SECTIONS_VALUE,
	);
	const courseQuery = useQuery({
		...getCourseAnnouncementsOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
		enabled: !sectionId,
	});
	const sectionQuery = useQuery({
		...getSectionAnnouncementsOptions(sectionId ?? ""),
		enabled: !!sectionId,
	});
	const { data, isLoading } = sectionId ? sectionQuery : courseQuery;

	const onCreated = () => setIsOpen(false);
	const courseCreate = useCreateAnnouncement(courseId, onCreated);
	const sectionCreate = useCreateSectionAnnouncement(
		sectionId ?? "",
		onCreated,
	);
	const createMutation = sectionId ? sectionCreate : courseCreate;

	const announcements = data?.data ?? [];

	const actions = (
		<div className="flex items-center gap-2">
			{!sectionId && (
				<SectionFilter
					courseId={courseId}
					value={sectionFilter}
					onValueChange={setSectionFilter}
				/>
			)}
			<FormDialog
				title="Add announcement"
				description="Post an announcement to everyone in this section."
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
					sectionScoped={!!sectionId}
					sectionId={sectionId}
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
			fill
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
			<MessageGroup className="gap-3">
				{announcements.map((item) => (
					<CourseAnnouncementItem
						key={item.id}
						item={item}
						courseId={courseId}
					/>
				))}
			</MessageGroup>
		</ListCard>
	);
}
