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
import { ChatMembersDialog } from "./chat-members-dialog";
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

	const [editing, setEditing] = useState<IChatMessageRow | null>(null);
	const [files, setFiles] = useState<File[]>([]);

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
							onEdit={setEditing}
							onDelete={(id) => remove.mutate(id)}
						/>
					),
				};
			}),
		[messages, session?.user.id, canManage, remove],
	);

	const shell = "flex min-h-0 flex-1 flex-col gap-3 p-3";

	if (isLoading) {
		return (
			<div className={cn(shell, className)}>
				<LoadingState art={<QaEmptyArt />} text="Loading chat…" />
			</div>
		);
	}
	if (isError) {
		return (
			<div className={cn(shell, className)}>
				<ErrorState text="Couldn't load the chat." reset={() => refetch()} />
			</div>
		);
	}

	function handleSend(body: string, sentFiles: File[]) {
		if (editing) {
			edit.mutate({ messageId: editing.id, body });
			setEditing(null);
			return;
		}
		send.mutate({ body, files: sentFiles });
		setFiles([]);
	}

	return (
		<div className={cn(shell, className)}>
			<div className="flex shrink-0 items-center gap-2">
				<ChatMembersDialog courseId={courseId} />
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
				pendingLabel={send.isPending ? "Sending…" : undefined}
				emptyState={
					<EmptyState
						art={<QaEmptyArt />}
						title="No messages yet, say hello"
					/>
				}
			/>

			<div className="flex shrink-0 flex-col gap-2">
				{editing && (
					<div className="flex items-center gap-2 rounded-md border px-2 py-1">
						<span className="min-w-0 flex-1 truncate text-muted-foreground text-xs">
							Editing, {editing.body}
						</span>
						<Button
							size="sm"
							variant="ghost"
							aria-label="Cancel edit"
							onClick={() => setEditing(null)}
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
					files={editing ? undefined : files}
					onFilesChange={editing ? undefined : setFiles}
				/>
			</div>
		</div>
	);
}
