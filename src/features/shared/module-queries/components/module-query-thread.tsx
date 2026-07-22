"use client";

import { useQuery } from "@tanstack/react-query";
import { SendIcon } from "lucide-react";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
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
import { formatRelativeTime } from "#/lib/date";
import { useReplyModuleQuery, useResolveModuleQuery } from "../mutations";
import { getModuleQueryOptions } from "../queries";

export function ModuleQueryThread({
	moduleId,
	queryId,
	canResolve = false,
}: {
	moduleId: string;
	queryId: string;
	canResolve?: boolean;
}) {
	const { data: thread, isLoading } = useQuery(getModuleQueryOptions(queryId));
	const [content, setContent] = useState("");

	const replyMutation = useReplyModuleQuery(moduleId, queryId, () =>
		setContent(""),
	);
	const resolveMutation = useResolveModuleQuery(moduleId, queryId);

	if (isLoading || !thread) return <LoadingState />;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-start justify-between gap-2">
				<h3 className="text-base font-bold">
					{thread.student?.name ?? "Student"}
				</h3>
				{canResolve && (
					<Button
						variant={thread.isResolved ? "default" : "outline"}
						size="sm"
						disabled={resolveMutation.isPending}
						onClick={() => resolveMutation.mutate(!thread.isResolved)}
					>
						{thread.isResolved ? "Resolved" : "Mark resolved"}
					</Button>
				)}
				{!canResolve && (
					<Badge variant={thread.isResolved ? "default" : "outline"}>
						{thread.isResolved ? "Resolved" : "Open"}
					</Badge>
				)}
			</div>

			<Separator />

			<MessageScrollerProvider>
				<MessageScroller className="h-96 rounded-lg border">
					<MessageScrollerViewport>
						<MessageScrollerContent className="p-3">
							{(thread.messages ?? []).map((message) => {
								const isStudent = message.authorId === thread.studentId;
								return (
									<Message key={message.id} align={isStudent ? "start" : "end"}>
										<MessageContent>
											<MessageHeader>
												<span>{message.author?.name ?? "User"}</span>
												<span className="ml-auto font-normal">
													{formatRelativeTime(message.createdAt)}
												</span>
											</MessageHeader>
											<Bubble variant={isStudent ? "muted" : "default"}>
												<BubbleContent>
													<span className="whitespace-pre-wrap">
														{message.content}
													</span>
												</BubbleContent>
											</Bubble>
										</MessageContent>
									</Message>
								);
							})}
						</MessageScrollerContent>
					</MessageScrollerViewport>
					<MessageScrollerButton />
				</MessageScroller>
			</MessageScrollerProvider>

			<div className="flex flex-col gap-2">
				<Textarea
					value={content}
					placeholder="Write a reply…"
					onChange={(e) => setContent(e.target.value)}
				/>
				<Button
					className="self-end"
					size="sm"
					disabled={content.trim().length === 0 || replyMutation.isPending}
					onClick={() => replyMutation.mutate({ content: content.trim() })}
				>
					{replyMutation.isPending ? (
						<Spinner className="size-4" />
					) : (
						<SendIcon />
					)}
					Send
				</Button>
			</div>
		</div>
	);
}
