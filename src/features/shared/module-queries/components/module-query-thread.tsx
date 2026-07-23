"use client";

import { useQuery } from "@tanstack/react-query";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Separator } from "#/components/ui/separator";
import { authClient } from "#/lib/auth-client";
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
	const { data: session } = authClient.useSession();

	const replyMutation = useReplyModuleQuery(moduleId, queryId);
	const resolveMutation = useResolveModuleQuery(moduleId, queryId);

	if (isLoading || !thread) return <LoadingState />;

	const viewerId = session?.user?.id;

	const messages: IChatMessage[] = (thread.messages ?? []).map((message) => ({
		id: String(message.id),
		authorId: message.authorId,
		authorName:
			message.authorId === viewerId
				? "You"
				: (message.author?.name ??
					(message.authorId === thread.studentId ? "Student" : "Staff")),
		authorImage: message.author?.image,
		createdAt: message.createdAt,
		body: <span className="whitespace-pre-wrap">{message.body}</span>,
		isOwn: message.authorId === viewerId,
	}));

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
			<div className="flex items-start justify-between gap-2">
				<h3 className="font-heading text-sm font-bold tracking-tight">
					{thread.student?.name ?? "Student"}
				</h3>
				{canResolve ? (
					<Button
						variant={thread.isResolved ? "outline" : "default"}
						size="sm"
						disabled={resolveMutation.isPending}
						onClick={() => resolveMutation.mutate(!thread.isResolved)}
					>
						{thread.isResolved ? "Reopen" : "Mark resolved"}
					</Button>
				) : (
					<Badge variant={thread.isResolved ? "success" : "warning"}>
						{thread.isResolved ? "Resolved" : "Open"}
					</Badge>
				)}
			</div>

			<Separator />

			<ChatThread
				messages={messages}
				className="min-h-0 flex-1"
				emptyState={
					<EmptyState title="No messages yet, send a reply to start the thread." />
				}
			/>

			<ChatComposer
				placeholder="Write a reply…"
				isPending={replyMutation.isPending}
				onSend={(body) => replyMutation.mutate({ body })}
			/>
		</div>
	);
}
