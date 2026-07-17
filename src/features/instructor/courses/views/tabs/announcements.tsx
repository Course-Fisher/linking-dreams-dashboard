"use client";

import { useQuery } from "@tanstack/react-query";
import {
	EditIcon,
	ExternalLinkIcon,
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
import {
	getLessonAnnouncementsOptions,
	useCreateAnnouncement,
	useDeleteAnnouncement,
	useUpdateAnnouncement,
} from "#/features/instructor/courses/api-announcements";
import type { IAnnouncement } from "#/features/instructor/courses/types";
import { AnnouncementForm } from "#/features/shared/announcements/components/announcement-form";
import { AnnouncementsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

function LessonAnnouncementItem({
	item,
	lessonId,
	courseId,
	sectionId,
}: {
	item: IAnnouncement;
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateAnnouncement(lessonId, () =>
		setIsEditOpen(false),
	);
	const deleteMutation = useDeleteAnnouncement(lessonId, () =>
		setIsDeleteOpen(false),
	);

	return (
		<>
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<MegaphoneIcon className="size-3" />
						<span>{item.title}</span>
					</MessageHeader>
					<Bubble variant={item.isPublished ? "default" : "muted"}>
						<BubbleContent>
							<RichTextContent html={item.content} />
							{item.url && (
								<a
									href={item.url}
									target="_blank"
									rel="noopener noreferrer"
									className="mt-2 inline-flex max-w-full items-center gap-1.5 text-xs underline underline-offset-2 hover:no-underline"
								>
									<ExternalLinkIcon className="size-3 shrink-0" />
									<span className="truncate">{item.url}</span>
								</a>
							)}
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
					sectionId={sectionId}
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

export function LessonAnnouncementsTab({
	lessonId,
	courseId,
	sectionId,
}: {
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getLessonAnnouncementsOptions(lessonId));

	const createMutation = useCreateAnnouncement(lessonId, () =>
		setIsOpen(false),
	);
	const announcements = data?.data ?? [];

	const actions = (
		<FormDialog
			title="Add announcement"
			description="Post an announcement to this lesson."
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
				sectionId={sectionId}
				onSubmit={(values) =>
					createMutation.mutate({ ...values, lessonId: Number(lessonId) })
				}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<ListCard
			fill={false}
			icon={<MegaphoneIcon className="size-5" />}
			title="Announcements"
			description="Manage this lesson's announcements."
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
					<LessonAnnouncementItem
						key={item.id}
						item={item}
						lessonId={lessonId}
						courseId={courseId}
						sectionId={sectionId}
					/>
				))}
			</MessageGroup>
		</ListCard>
	);
}
