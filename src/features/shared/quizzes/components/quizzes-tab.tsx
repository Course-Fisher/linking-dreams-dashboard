"use client";

import { useQuery } from "@tanstack/react-query";
import { ListChecksIcon, PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { QuizzesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { TabCard } from "#/components/shared/tab-card";
import { Badge } from "#/components/ui/badge";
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
import { ScrollArea } from "#/components/ui/scroll-area";
import { Spinner } from "#/components/ui/spinner";
import { useDeleteQuiz } from "#/features/shared/quizzes/mutations";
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
		<TabCard
			icon={<ListChecksIcon className="size-5" />}
			title="Quizzes"
			description="Author assessments for this course"
			action={createButton}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0 pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={!data || data.length === 0}
					className="px-4"
					emptyArt={<QuizzesEmptyArt />}
					emptyTitle="No quizzes yet"
					emptyDescription="Create a quiz to test what learners have understood."
					emptyAction={createButton}
				>
					<ScrollArea className="min-h-0 flex-1 px-4">
						<div className="grid grid-cols-1 gap-2 pb-4">
							{data?.map((item) => (
								<QuizItem
									key={item.id}
									item={item}
									onEdit={() => setEditingId(String(item.id))}
								/>
							))}
						</div>
					</ScrollArea>
				</AsyncListContent>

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
			</CardContent>
		</TabCard>
	);
}
