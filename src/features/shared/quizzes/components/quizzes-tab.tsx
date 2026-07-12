"use client";

import { useQuery } from "@tanstack/react-query";
import {
	CircleCheckIcon,
	CircleIcon,
	ListChecksIcon,
	PencilIcon,
	PlusIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageGroup,
	MessageHeader,
} from "#/components/ui/message";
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
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";
import { cn } from "#/lib/utils";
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

function QuizPreviewDialog({
	quizId,
	title,
	open,
	onOpenChange,
}: {
	quizId: string;
	title: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { data, isLoading } = useQuery({
		...getQuizOptions(quizId),
		enabled: open,
	});

	return (
		<ViewDialog title={title} open={open} onOpenChange={onOpenChange}>
			{isLoading || !data ? (
				<div className="flex items-center gap-2 text-sm text-muted-foreground">
					<Spinner className="size-4" />
					Loading quiz…
				</div>
			) : (
				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap gap-1.5">
						<Badge variant={data.isPublished ? "default" : "secondary"}>
							{data.isPublished ? "Published" : "Draft"}
						</Badge>
						<Badge variant="outline">Pass at {data.passingScore}%</Badge>
						<Badge variant="outline">
							{data.questions.length}{" "}
							{data.questions.length === 1 ? "question" : "questions"}
						</Badge>
					</div>

					{data.description && (
						<p className="text-sm text-muted-foreground">{data.description}</p>
					)}

					<div className="flex flex-col gap-3">
						{data.questions.map((question, index) => (
							<div key={question.id} className="rounded-lg border p-3">
								<p className="text-sm font-medium">
									{index + 1}. {question.prompt}{" "}
									<span className="font-normal text-muted-foreground">
										({question.points} {question.points === 1 ? "pt" : "pts"})
									</span>
								</p>
								<ul className="mt-2 flex flex-col gap-1">
									{question.options.map((option) => (
										<li
											key={option.id}
											className={cn(
												"flex items-center gap-2 text-sm",
												option.isCorrect
													? "font-medium text-primary"
													: "text-muted-foreground",
											)}
										>
											{option.isCorrect ? (
												<CircleCheckIcon className="size-3.5 shrink-0" />
											) : (
												<CircleIcon className="size-3.5 shrink-0" />
											)}
											{option.text}
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>
			)}
		</ViewDialog>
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
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const deleteMutation = useDeleteQuiz(String(item.courseId), () =>
		setIsDeleteOpen(false),
	);
	const updateMutation = useUpdateQuiz(String(item.courseId), String(item.id));

	return (
		<>
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<ListChecksIcon className="size-3" />
						<span className="line-clamp-1">{item.title}</span>
						<SectionBadge
							courseId={String(item.courseId)}
							sectionId={item.sectionId}
							scope={item.scope}
						/>
						<Badge
							variant={item.isPublished ? "default" : "outline"}
							className="ml-auto"
						>
							{item.isPublished ? "Published" : "Draft"}
						</Badge>
					</MessageHeader>
					<Bubble
						variant={item.isPublished ? "default" : "muted"}
						className="w-full"
					>
						<BubbleContent asChild className="w-full">
							<button
								type="button"
								className="text-left"
								onClick={() => setIsPreviewOpen(true)}
							>
								{item.questionCount} question(s) · pass at {item.passingScore}%
							</button>
						</BubbleContent>
					</Bubble>
					<MessageFooter className="gap-1">
						<PublishToggleButton
							isPublished={item.isPublished}
							variant="outline"
							size="xs"
							disabled={updateMutation.isPending}
							onClick={() =>
								updateMutation.mutate({ isPublished: !item.isPublished })
							}
						/>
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
					</MessageFooter>
				</MessageContent>
			</Message>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(String(item.id))}
				/>
			)}

			<QuizPreviewDialog
				quizId={String(item.id)}
				title={item.title}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}

export function CourseQuizzesTab({ courseId }: { courseId: string }) {
	const [sectionFilter, setSectionFilter] = useState(ALL_SECTIONS_VALUE);
	const { data, isLoading } = useQuery(
		getCourseQuizzesOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	const createButton = (
		<div className="flex items-center gap-2">
			<SectionFilter
				courseId={courseId}
				value={sectionFilter}
				onValueChange={setSectionFilter}
			/>
			<Button size="sm" onClick={() => setIsCreateOpen(true)}>
				<PlusIcon />
				New quiz
			</Button>
		</div>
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
				<MessageGroup className="gap-3">
					{data?.map((item) => (
						<QuizItem
							key={item.id}
							item={item}
							onEdit={() => setEditingId(String(item.id))}
						/>
					))}
				</MessageGroup>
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
