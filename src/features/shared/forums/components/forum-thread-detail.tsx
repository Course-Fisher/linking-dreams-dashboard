import { useQuery } from "@tanstack/react-query";
import {
	ArrowLeftIcon,
	EyeIcon,
	EyeOffIcon,
	FlagIcon,
	LockIcon,
	LockOpenIcon,
	PinIcon,
	PinOffIcon,
	Trash2Icon,
	XIcon,
} from "lucide-react";
import { useState } from "react";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import { Marker, MarkerContent } from "#/components/ui/marker";
import {
	Message,
	MessageAvatar,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { authClient } from "#/lib/auth-client";
import { formatRelativeTime } from "#/lib/date";
import { THREAD_TYPE_LABELS } from "../constants";
import {
	useCreatePost,
	useDeleteThread,
	useHideContent,
	useModerateThread,
	useToggleThreadVote,
} from "../mutations";
import { getForumThreadOptions } from "../queries";
import type { IForumPost } from "../types";
import { AttachmentList } from "./attachment-list";
import { ForumPostTree } from "./forum-post-tree";
import { HiddenBadge } from "./hidden-badge";
import { ReportDialog } from "./report-dialog";
import { VoteButton } from "./vote-button";

function initials(name: string): string {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0] ?? "")
			.join("")
			.toUpperCase() || "?"
	);
}

export function ForumThreadDetail({
	courseId,
	threadId,
	onBack,
}: {
	courseId: string;
	threadId: string;
	onBack: () => void;
}) {
	const { data: session } = authClient.useSession();
	const {
		data: thread,
		isLoading,
		isError,
		refetch,
	} = useQuery(getForumThreadOptions(threadId));

	const [replyingTo, setReplyingTo] = useState<IForumPost | null>(null);
	const [reportOpen, setReportOpen] = useState(false);

	const vote = useToggleThreadVote(courseId, threadId);
	const moderate = useModerateThread(courseId, threadId);
	const hide = useHideContent(courseId, threadId);
	const removeThread = useDeleteThread(courseId, onBack);
	const createPost = useCreatePost(threadId, () => setReplyingTo(null));

	if (isLoading) {
		return <LoadingState art={<QaEmptyArt />} text="Loading thread…" />;
	}
	if (isError || !thread) {
		return (
			<ErrorState text="Couldn't load that thread." reset={() => refetch()} />
		);
	}

	const isOwn = session?.user.id === thread.author?.id;
	const canManage = thread.canManage;

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<Button size="sm" variant="ghost" onClick={onBack}>
					<ArrowLeftIcon />
					All threads
				</Button>
				<div className="flex-1" />
				{canManage && (
					<>
						<Button
							size="sm"
							variant="ghost"
							disabled={moderate.isPending}
							onClick={() => moderate.mutate({ isPinned: !thread.isPinned })}
						>
							{thread.isPinned ? <PinOffIcon /> : <PinIcon />}
							{thread.isPinned ? "Unpin" : "Pin"}
						</Button>
						<Button
							size="sm"
							variant="ghost"
							disabled={moderate.isPending}
							onClick={() => moderate.mutate({ isLocked: !thread.isLocked })}
						>
							{thread.isLocked ? <LockOpenIcon /> : <LockIcon />}
							{thread.isLocked ? "Unlock" : "Lock"}
						</Button>
						<Button
							size="sm"
							variant="ghost"
							disabled={hide.isPending}
							onClick={() =>
								hide.mutate({
									targetType: "thread",
									targetId: thread.id,
									isHidden: !thread.isHidden,
								})
							}
						>
							{thread.isHidden ? <EyeIcon /> : <EyeOffIcon />}
							{thread.isHidden ? "Unhide" : "Hide"}
						</Button>
					</>
				)}
				{(isOwn || canManage) && (
					<Button
						size="sm"
						variant="ghost"
						disabled={removeThread.isPending}
						onClick={() => removeThread.mutate(threadId)}
					>
						<Trash2Icon />
						Delete
					</Button>
				)}
				{!isOwn && (
					<Button size="sm" variant="ghost" onClick={() => setReportOpen(true)}>
						<FlagIcon />
						Report
					</Button>
				)}
			</div>

			<div className="min-h-0 flex-1 overflow-y-auto">
				<article className="flex flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<h2 className="font-bold text-lg tracking-[-0.02em]">
							{thread.title}
						</h2>
						<Badge variant={thread.type === "question" ? "info" : "neutral"}>
							{THREAD_TYPE_LABELS[thread.type]}
						</Badge>
						{thread.isPinned && <Badge variant="warning">Pinned</Badge>}
						{thread.isLocked && <Badge variant="neutral">Locked</Badge>}
						{thread.isHidden && <HiddenBadge reason={thread.hiddenReason} />}
					</div>

					<Message>
						<MessageAvatar>
							<Avatar size="sm">
								{thread.author?.image && (
									<AvatarImage src={thread.author.image} alt="" />
								)}
								<AvatarFallback>
									{initials(thread.author?.name ?? "?")}
								</AvatarFallback>
							</Avatar>
						</MessageAvatar>
						<MessageContent>
							<MessageHeader className="gap-2">
								<span className="font-bold">
									{thread.author?.name ?? "Learner"}
								</span>
								<span>{formatRelativeTime(thread.createdAt)}</span>
							</MessageHeader>
							<Bubble variant="outline" className="max-w-[70ch]">
								<BubbleContent>
									<div className="flex flex-col gap-1">
										<p className="whitespace-pre-wrap break-words">
											{thread.body}
										</p>
										<AttachmentList files={thread.files} />
									</div>
								</BubbleContent>
							</Bubble>
							<MessageFooter>
								<VoteButton
									count={thread.upvoteCount}
									hasUpvoted={thread.hasUpvoted}
									disabled={vote.isPending}
									onToggle={(upvoted) => vote.mutate(upvoted)}
								/>
							</MessageFooter>
						</MessageContent>
					</Message>

					<Marker variant="separator" className="my-2">
						<MarkerContent>
							{thread.replyCount === 1
								? "1 reply"
								: `${thread.replyCount} replies`}
						</MarkerContent>
					</Marker>
				</article>

				{thread.posts.length === 0 ? (
					<EmptyState art={<QaEmptyArt />} title="No replies yet" />
				) : (
					<ForumPostTree
						posts={thread.posts}
						courseId={courseId}
						threadId={threadId}
						threadAuthorId={thread.author?.id}
						canManage={canManage}
						isLocked={thread.isLocked}
						currentUserId={session?.user.id}
						replyingToId={replyingTo?.id ?? null}
						onReplyTo={setReplyingTo}
					/>
				)}
			</div>

			{thread.isLocked && !canManage ? (
				<p className="text-muted-foreground text-sm">
					This thread is locked. No new replies.
				</p>
			) : (
				<div className="flex flex-col gap-2">
					{replyingTo && (
						<div className="flex items-center gap-2 rounded-md border px-2 py-1">
							<span className="min-w-0 flex-1 truncate text-muted-foreground text-xs">
								Replying to {replyingTo.author?.name ?? "a reply"} -{" "}
								{replyingTo.body}
							</span>
							<Button
								size="sm"
								variant="ghost"
								aria-label="Cancel reply"
								onClick={() => setReplyingTo(null)}
							>
								<XIcon />
							</Button>
						</div>
					)}
					<ChatComposer
						placeholder={
							replyingTo ? "Write a reply…" : "Add to the discussion…"
						}
						sendLabel="Post"
						isPending={createPost.isPending}
						onSend={(body) =>
							createPost.mutate({ body, parentId: replyingTo?.id })
						}
					/>
				</div>
			)}

			<ReportDialog
				open={reportOpen}
				onOpenChange={setReportOpen}
				targetType="thread"
				targetId={thread.id}
			/>
		</div>
	);
}
