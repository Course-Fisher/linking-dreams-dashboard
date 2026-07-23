"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon, CircleIcon, TrashIcon } from "lucide-react";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Separator } from "#/components/ui/separator";
import {
	useCreateAnswer,
	useDeleteAnswer,
	useUpdateAnswer,
	useUpdateQuestion,
} from "#/features/shared/qa/mutations";
import { getQuestionOptions } from "#/features/shared/qa/queries";
import { authClient } from "#/lib/auth-client";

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
	const { data: session } = authClient.useSession();

	const createAnswer = useCreateAnswer(courseId, questionId);
	const resolveMutation = useUpdateQuestion(courseId, questionId);
	const acceptMutation = useUpdateAnswer(courseId, questionId);
	const deleteMutation = useDeleteAnswer(courseId, questionId);

	if (isLoading || !question) return <LoadingState />;

	const viewerId = session?.user?.id;

	const messages: IChatMessage[] = [
		{
			id: `question-${question.id}`,
			authorId: question.authorId,
			authorName:
				question.authorId === viewerId
					? "You"
					: (question.author?.name ?? "Learner"),
			authorImage: question.author?.image,
			createdAt: question.createdAt,
			body: <span className="whitespace-pre-wrap">{question.body}</span>,
			isOwn: question.authorId === viewerId,
			variant: "outline",
			headerExtra: <Badge variant="info">Question</Badge>,
		},
		...question.answers.map<IChatMessage>((answer) => ({
			id: `answer-${answer.id}`,
			authorId: answer.authorId,
			authorName:
				answer.authorId === viewerId ? "You" : (answer.author?.name ?? "User"),
			authorImage: answer.author?.image,
			createdAt: answer.createdAt,
			body: <span className="whitespace-pre-wrap">{answer.body}</span>,
			isOwn: answer.authorId === viewerId,
			headerExtra: answer.isAccepted ? (
				<Badge variant="success">Accepted</Badge>
			) : null,
			footer: (
				<>
					<Button
						variant="ghost"
						size="icon-sm"
						title={answer.isAccepted ? "Unaccept answer" : "Accept answer"}
						disabled={acceptMutation.isPending}
						onClick={() =>
							acceptMutation.mutate({
								id: String(answer.id),
								payload: { isAccepted: !answer.isAccepted },
							})
						}
					>
						{answer.isAccepted ? (
							<CheckCircle2Icon className="text-success" />
						) : (
							<CircleIcon />
						)}
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						title="Delete answer"
						className="text-muted-foreground hover:text-destructive"
						disabled={deleteMutation.isPending}
						onClick={() => deleteMutation.mutate(String(answer.id))}
					>
						<TrashIcon />
					</Button>
				</>
			),
		})),
	];

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
			<div className="flex items-start justify-between gap-2">
				<h3 className="font-heading text-sm font-bold tracking-tight">
					{question.title}
				</h3>
				<Button
					variant={question.isResolved ? "outline" : "default"}
					size="sm"
					disabled={resolveMutation.isPending}
					onClick={() =>
						resolveMutation.mutate({ isResolved: !question.isResolved })
					}
				>
					{question.isResolved ? "Reopen" : "Mark resolved"}
				</Button>
			</div>

			<Separator />

			<ChatThread messages={messages} className="min-h-0 flex-1" />

			<ChatComposer
				placeholder="Write an answer…"
				sendLabel="Post answer"
				isPending={createAnswer.isPending}
				onSend={(body) => createAnswer.mutate(body)}
			/>
		</div>
	);
}
