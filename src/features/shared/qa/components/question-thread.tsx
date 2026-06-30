"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
	CheckCircle2Icon,
	CircleIcon,
	SendIcon,
	TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Separator } from "#/components/ui/separator";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import {
	useCreateAnswer,
	useDeleteAnswer,
	useUpdateAnswer,
	useUpdateQuestion,
} from "#/features/shared/qa/mutations";
import { getQuestionOptions } from "#/features/shared/qa/queries";
import type { IQaAnswer } from "#/features/shared/qa/types";

function AnswerRow({
	answer,
	courseId,
	questionId,
}: {
	answer: IQaAnswer;
	courseId: string;
	questionId: string;
}) {
	const acceptMutation = useUpdateAnswer(courseId, questionId);
	const deleteMutation = useDeleteAnswer(courseId, questionId);

	return (
		<div
			className={`rounded-lg border p-3 ${
				answer.isAccepted
					? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30"
					: ""
			}`}
		>
			<div className="mb-1 flex items-center justify-between gap-2">
				<span className="text-sm font-medium">
					{answer.author?.name ?? "User"}
				</span>
				<div className="flex items-center gap-1">
					{answer.isAccepted && <Badge variant="default">Accepted</Badge>}
					<Button
						variant="ghost"
						size="icon-sm"
						title={answer.isAccepted ? "Unaccept" : "Accept answer"}
						disabled={acceptMutation.isPending}
						onClick={() =>
							acceptMutation.mutate({
								id: String(answer.id),
								payload: { isAccepted: !answer.isAccepted },
							})
						}
					>
						{answer.isAccepted ? (
							<CheckCircle2Icon className="text-emerald-600" />
						) : (
							<CircleIcon />
						)}
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						disabled={deleteMutation.isPending}
						onClick={() => deleteMutation.mutate(String(answer.id))}
					>
						<TrashIcon />
					</Button>
				</div>
			</div>
			<p className="whitespace-pre-wrap text-sm text-muted-foreground">
				{answer.body}
			</p>
			<span className="mt-1 block text-xs text-muted-foreground">
				{formatDistanceToNow(answer.createdAt, { addSuffix: true })}
			</span>
		</div>
	);
}

export function QuestionThread({
	courseId,
	questionId,
}: {
	courseId: string;
	questionId: string;
}) {
	const { data: question, isLoading } = useQuery(
		getQuestionOptions(questionId),
	);
	const [body, setBody] = useState("");

	const createAnswer = useCreateAnswer(courseId, questionId, () => setBody(""));
	const resolveMutation = useUpdateQuestion(courseId, questionId);

	if (isLoading || !question) return <LoadingState />;

	return (
		<div className="flex flex-col gap-4">
			<div>
				<div className="flex items-start justify-between gap-2">
					<h3 className="text-base font-semibold">{question.title}</h3>
					<Button
						variant={question.isResolved ? "default" : "outline"}
						size="sm"
						disabled={resolveMutation.isPending}
						onClick={() =>
							resolveMutation.mutate({ isResolved: !question.isResolved })
						}
					>
						{question.isResolved ? "Resolved" : "Mark resolved"}
					</Button>
				</div>
				<p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
					{question.body}
				</p>
				<span className="mt-1 block text-xs text-muted-foreground">
					Asked by {question.author?.name ?? "User"} ·{" "}
					{formatDistanceToNow(question.createdAt, { addSuffix: true })}
				</span>
			</div>

			<Separator />

			<div className="flex flex-col gap-2">
				<span className="text-sm font-medium">
					{question.answers.length} answer(s)
				</span>
				{question.answers.map((answer) => (
					<AnswerRow
						key={answer.id}
						answer={answer}
						courseId={courseId}
						questionId={questionId}
					/>
				))}
			</div>

			<div className="flex flex-col gap-2">
				<Textarea
					value={body}
					placeholder="Write an answer…"
					onChange={(e) => setBody(e.target.value)}
				/>
				<Button
					className="self-end"
					size="sm"
					disabled={body.trim().length === 0 || createAnswer.isPending}
					onClick={() => createAnswer.mutate(body.trim())}
				>
					{createAnswer.isPending ? (
						<Spinner className="size-4" />
					) : (
						<SendIcon />
					)}
					Post answer
				</Button>
			</div>
		</div>
	);
}
