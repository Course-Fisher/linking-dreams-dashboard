import {
	CheckCircle2Icon,
	EyeIcon,
	EyeOffIcon,
	FlagIcon,
	ReplyIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageAvatar,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import { formatRelativeTime } from "#/lib/date";
import { MAX_POST_DEPTH } from "../constants";
import {
	useDeletePost,
	useHideContent,
	useTogglePostVote,
	useUpdatePost,
} from "../mutations";
import type { IForumPost } from "../types";
import { AttachmentList } from "./attachment-list";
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

export function ForumPostItem({
	post,
	courseId,
	threadId,
	threadAuthorId,
	canManage,
	isLocked,
	currentUserId,
	replyingToId,
	onReplyTo,
}: {
	post: IForumPost;
	courseId: string;
	threadId: string;
	threadAuthorId?: string;
	canManage: boolean;
	isLocked: boolean;
	currentUserId?: string;
	replyingToId: number | null;
	onReplyTo: (post: IForumPost | null) => void;
}) {
	const [reportOpen, setReportOpen] = useState(false);
	const vote = useTogglePostVote(threadId);
	const update = useUpdatePost(threadId);
	const remove = useDeletePost(threadId);
	const hide = useHideContent(courseId, threadId);

	const isOwn = currentUserId === post.author?.id;
	const isPending = post.id < 0;
	const canMarkAnswer = canManage || currentUserId === threadAuthorId;

	const bubbleVariant = post.isHidden
		? "destructive"
		: post.isAnswer
			? "outline"
			: isOwn
				? "tinted"
				: "muted";

	return (
		<Message>
			<MessageAvatar>
				<Avatar size="sm">
					{post.author?.image && <AvatarImage src={post.author.image} alt="" />}
					<AvatarFallback>{initials(post.author?.name ?? "?")}</AvatarFallback>
				</Avatar>
			</MessageAvatar>

			<MessageContent>
				<MessageHeader className="gap-2">
					<span className="font-bold">{post.author?.name ?? "Learner"}</span>
					<span>{formatRelativeTime(post.createdAt)}</span>
					{post.isAnswer && (
						<Badge variant="success">
							<CheckCircle2Icon />
							Answer
						</Badge>
					)}
					{post.isHidden && <HiddenBadge reason={post.hiddenReason} />}
				</MessageHeader>

				<Bubble
					variant={bubbleVariant}
					className={
						replyingToId === post.id
							? "ring-2 ring-ring/40 rounded-lg"
							: undefined
					}
				>
					<BubbleContent>
						<div className="flex flex-col gap-1">
							<p className="whitespace-pre-wrap break-words">{post.body}</p>
							<AttachmentList files={post.files} size="xs" />
						</div>
					</BubbleContent>
				</Bubble>

				<MessageFooter className="flex-wrap gap-0.5">
					<VoteButton
						count={post.upvoteCount}
						hasUpvoted={post.hasUpvoted}
						disabled={isPending || vote.isPending}
						onToggle={(upvoted) => vote.mutate({ postId: post.id, upvoted })}
					/>

					{!isLocked && post.depth < MAX_POST_DEPTH && (
						<Button
							size="sm"
							variant="ghost"
							disabled={isPending}
							onClick={() => onReplyTo(replyingToId === post.id ? null : post)}
						>
							<ReplyIcon />
							Reply
						</Button>
					)}

					{canMarkAnswer && !isPending && (
						<Button
							size="sm"
							variant="ghost"
							disabled={update.isPending}
							onClick={() =>
								update.mutate({ postId: post.id, isAnswer: !post.isAnswer })
							}
						>
							<CheckCircle2Icon />
							{post.isAnswer ? "Unmark answer" : "Mark as answer"}
						</Button>
					)}

					{canManage && !isPending && (
						<Button
							size="sm"
							variant="ghost"
							disabled={hide.isPending}
							onClick={() =>
								hide.mutate({
									targetType: "post",
									targetId: post.id,
									isHidden: !post.isHidden,
								})
							}
						>
							{post.isHidden ? <EyeIcon /> : <EyeOffIcon />}
							{post.isHidden ? "Unhide" : "Hide"}
						</Button>
					)}

					{(isOwn || canManage) && !isPending && (
						<Button
							size="sm"
							variant="ghost"
							disabled={remove.isPending}
							onClick={() => remove.mutate(post.id)}
						>
							<Trash2Icon />
							Delete
						</Button>
					)}

					{!isOwn && !isPending && (
						<Button
							size="sm"
							variant="ghost"
							onClick={() => setReportOpen(true)}
						>
							<FlagIcon />
							Report
						</Button>
					)}
				</MessageFooter>
			</MessageContent>

			<ReportDialog
				open={reportOpen}
				onOpenChange={setReportOpen}
				targetType="post"
				targetId={post.id}
			/>
		</Message>
	);
}
