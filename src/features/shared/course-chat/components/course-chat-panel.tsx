import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { authClient } from "#/lib/auth-client";
import { cn } from "#/lib/utils";
import { READ_DEBOUNCE_MS } from "../constants";
import { useCourseChatStream } from "../hooks/use-course-chat-stream";
import {
	useDeleteChatMessage,
	useEditChatMessage,
	useMarkChatRead,
	useSendChatMessage,
} from "../mutations";
import {
	getChatMessagesOptions,
	getChatUnreadForCourseOptions,
} from "../queries";
import type { IChatMessageRow } from "../types";
import { ChatMembersSheet } from "./chat-members-sheet";
import { ChatMessageActions } from "./chat-message-actions";
import { ChatMessageBody } from "./chat-message-body";

export function CourseChatPanel({
	courseId,
	canManage = false,
	className,
}: {
	courseId: string;
	canManage?: boolean;
	className?: string;
}) {
	const { data: session } = authClient.useSession();
	useCourseChatStream(courseId);

	const {
		data,
		isLoading,
		isError,
		refetch,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
	} = useInfiniteQuery(getChatMessagesOptions(courseId));
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	const send = useSendChatMessage(courseId);
	const edit = useEditChatMessage(courseId);
	const remove = useDeleteChatMessage(courseId);
	const markRead = useMarkChatRead(courseId);

	const [replyingTo, setReplyingTo] = useState<IChatMessageRow | null>(null);
	const [editing, setEditing] = useState<IChatMessageRow | null>(null);

	const messages = useMemo(() => {
		const rows = data?.pages.flatMap((page) => page.data) ?? [];
		const byId = new Map(rows.map((row) => [row.id, row] as const));
		return [...byId.values()].sort((a, b) => a.id - b.id);
	}, [data]);

	const newestId = messages.at(-1)?.id ?? 0;
	const lastSentReadRef = useRef(0);
	const debouncedMarkRead = useDebouncedCallback((id: number) => {
		markRead.mutate(id);
	}, READ_DEBOUNCE_MS);

	useEffect(() => {
		if (newestId <= 0 || newestId <= lastSentReadRef.current) return;
		if (typeof document !== "undefined" && document.hidden) return;
		lastSentReadRef.current = newestId;
		debouncedMarkRead(newestId);
	}, [newestId, debouncedMarkRead]);

	const chatMessages = useMemo<IChatMessage[]>(
		() =>
			messages.map((message) => {
				const isOwn = message.authorId === session?.user.id;
				return {
					id: String(message.id),
					authorId: message.authorId,
					authorName: message.author?.name ?? "Member",
					authorImage: message.author?.image,
					createdAt: message.createdAt,
					isOwn,
					body: <ChatMessageBody message={message} />,
					headerExtra: message.isEdited ? (
						<Badge variant="neutral">Edited</Badge>
					) : undefined,
					footer: (
						<ChatMessageActions
							message={message}
							isOwn={isOwn}
							canManage={canManage}
							onReply={setReplyingTo}
							onEdit={setEditing}
							onDelete={(id) => remove.mutate(id)}
						/>
					),
				};
			}),
		[messages, session?.user.id, canManage, remove],
	);

	if (isLoading) {
		return <LoadingState art={<QaEmptyArt />} text="Loading chat…" />;
	}
	if (isError) {
		return (
			<ErrorState text="Couldn't load the chat." reset={() => refetch()} />
		);
	}

	function handleSend(body: string) {
		if (editing) {
			edit.mutate({ messageId: editing.id, body });
			setEditing(null);
			return;
		}
		send.mutate({ body, parentId: replyingTo?.id });
		setReplyingTo(null);
	}

	return (
		<div className={cn("flex min-h-0 flex-1 flex-col gap-3", className)}>
			<div className="flex items-center gap-2">
				<ChatMembersSheet courseId={courseId} />
				{unread && unread.unreadCount > 0 && (
					<Badge variant="info">{unread.unreadCount} unread</Badge>
				)}
				<div className="flex-1" />
				{hasNextPage && (
					<Button
						size="sm"
						variant="ghost"
						disabled={isFetchingNextPage}
						onClick={() => fetchNextPage()}
					>
						{isFetchingNextPage && <Spinner data-icon="inline-start" />}
						Older messages
					</Button>
				)}
			</div>

			<ChatThread
				messages={chatMessages}
				className="min-h-0 flex-1 rounded-none border-0"
				emptyState={
					<EmptyState
						art={<QaEmptyArt />}
						title="No messages yet, say hello"
					/>
				}
			/>

			<div className="flex flex-col gap-2">
				{(replyingTo || editing) && (
					<div className="flex items-center gap-2 rounded-md border px-2 py-1">
						<span className="min-w-0 flex-1 truncate text-muted-foreground text-xs">
							{editing
								? `Editing, ${editing.body}`
								: `Replying to ${replyingTo?.author?.name ?? "a message"}, ${replyingTo?.body}`}
						</span>
						<Button
							size="sm"
							variant="ghost"
							aria-label={editing ? "Cancel edit" : "Cancel reply"}
							onClick={() => {
								setReplyingTo(null);
								setEditing(null);
							}}
						>
							<XIcon />
						</Button>
					</div>
				)}
				<ChatComposer
					key={editing ? `edit-${editing.id}` : "compose"}
					defaultValue={editing?.body ?? ""}
					placeholder={editing ? "Edit your message…" : "Message the class…"}
					sendLabel={editing ? "Save" : "Send"}
					isPending={send.isPending || edit.isPending}
					onSend={handleSend}
				/>
			</div>
		</div>
	);
}
