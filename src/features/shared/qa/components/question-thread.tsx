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
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import {
	MessageScroller,
	MessageScrollerButton,
	MessageScrollerContent,
	MessageScrollerProvider,
	MessageScrollerViewport,
} from "#/components/ui/message-scroller";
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
		<Message align="end">
			<MessageContent>
				<MessageHeader>
					<span>{answer.author?.name ?? "User"}</span>
					{answer.isAccepted && <Badge variant="default">Accepted</Badge>}
				</MessageHeader>
				<Bubble variant={answer.isAccepted ? "default" : "muted"}>
					<BubbleContent>
						<span className="whitespace-pre-wrap">{answer.body}</span>
					</BubbleContent>
				</Bubble>
				<MessageFooter className="gap-2">
					<span>
						{formatDistanceToNow(answer.createdAt, { addSuffix: true })}
					</span>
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
				</MessageFooter>
			</MessageContent>
		</Message>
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

			<Separator />

			<MessageScrollerProvider>
				<MessageScroller className="h-96 rounded-lg border">
					<MessageScrollerViewport>
						<MessageScrollerContent className="p-3">
							<Message>
								<MessageContent>
									<MessageHeader>
										<span>{question.author?.name ?? "User"}</span>
										<span className="ml-auto font-normal">
											{formatDistanceToNow(question.createdAt, {
												addSuffix: true,
											})}
										</span>
									</MessageHeader>
									<Bubble variant="muted">
										<BubbleContent>
											<span className="whitespace-pre-wrap">
												{question.body}
											</span>
										</BubbleContent>
									</Bubble>
								</MessageContent>
							</Message>
							{question.answers.map((answer) => (
								<AnswerRow
									key={answer.id}
									answer={answer}
									courseId={courseId}
									questionId={questionId}
								/>
							))}
						</MessageScrollerContent>
					</MessageScrollerViewport>
					<MessageScrollerButton />
				</MessageScroller>
			</MessageScrollerProvider>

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
