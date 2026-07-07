"use client";

import { useQuery } from "@tanstack/react-query";
import {
	EyeIcon,
	EyeOffIcon,
	ListChecksIcon,
	PencilIcon,
	PlusIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { QuizzesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import {
	useDeleteQuiz,
	useUpdateQuiz,
} from "#/features/shared/quizzes/mutations";
import {
	getCourseQuizzesOptions,
	getQuizOptions,
} from "#/features/shared/quizzes/queries";
import type { IQuizListItem } from "#/features/shared/quizzes/types";
import { QuizBuilderDialog } from "./quiz-builder-dialog";

/** Loads the full quiz (with questions) before opening the editor dialog. */
function EditQuizDialog({
	courseId,
	quizId,
	onClose,
}: {
	courseId: string;
	quizId: string;
	onClose: () => void;
}) {
	const { data, isLoading } = useQuery(getQuizOptions(quizId));

	if (isLoading || !data) {
		return (
			<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
				<Spinner className="size-8 text-white" />
			</div>
		);
	}

	return (
		<QuizBuilderDialog
			courseId={courseId}
			quiz={data}
			isOpen
			onOpenChange={(open) => !open && onClose()}
		/>
	);
}

function QuizItem({
	item,
	onEdit,
}: {
	item: IQuizListItem;
	onEdit: () => void;
}) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const deleteMutation = useDeleteQuiz(String(item.courseId), () =>
		setIsDeleteOpen(false),
	);
	const updateMutation = useUpdateQuiz(String(item.courseId), String(item.id));

	return (
		<>
			<Item variant={item.isPublished ? "primary" : "muted"}>
				<ItemMedia variant="icon">
					<ListChecksIcon />
				</ItemMedia>
				<ItemContent>
					<ItemTitle className="line-clamp-1">{item.title}</ItemTitle>
					<ItemDescription>
						{item.questionCount} question(s) · pass at {item.passingScore}%
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Badge variant={item.isPublished ? "default" : "outline"}>
						{item.isPublished ? "Published" : "Draft"}
					</Badge>
					<Button
						variant="outline"
						size="icon-sm"
						aria-label={item.isPublished ? "Unpublish" : "Publish"}
						disabled={updateMutation.isPending}
						onClick={() =>
							updateMutation.mutate({ isPublished: !item.isPublished })
						}
					>
						{item.isPublished ? <EyeOffIcon /> : <EyeIcon />}
					</Button>
					<Button variant="outline" size="icon-sm" onClick={onEdit}>
						<PencilIcon />
					</Button>
					<Button
						variant="destructive"
						size="icon-sm"
						onClick={() => setIsDeleteOpen(true)}
					>
						<TrashIcon />
					</Button>
				</ItemActions>
			</Item>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(String(item.id))}
				/>
			)}
		</>
	);
}

export function CourseQuizzesTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseQuizzesOptions(courseId));
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	const createButton = (
		<Button size="sm" onClick={() => setIsCreateOpen(true)}>
			<PlusIcon />
			New quiz
		</Button>
	);

	return (
		<>
			<ListCard
				icon={<ListChecksIcon className="size-5" />}
				title="Quizzes"
				description="Author assessments for this course"
				action={createButton}
				isLoading={isLoading}
				isEmpty={!data || data.length === 0}
				loading={
					<LoadingState art={<QuizzesEmptyArt />} text="Loading quizzes…" />
				}
				empty={<EmptyState art={<QuizzesEmptyArt />} title="No quizzes yet" />}
			>
				<div className="grid grid-cols-1 gap-2">
					{data?.map((item) => (
						<QuizItem
							key={item.id}
							item={item}
							onEdit={() => setEditingId(String(item.id))}
						/>
					))}
				</div>
			</ListCard>

			{isCreateOpen && (
				<QuizBuilderDialog
					courseId={courseId}
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				/>
			)}
			{editingId && (
				<EditQuizDialog
					courseId={courseId}
					quizId={editingId}
					onClose={() => setEditingId(null)}
				/>
			)}
		</>
	);
}
