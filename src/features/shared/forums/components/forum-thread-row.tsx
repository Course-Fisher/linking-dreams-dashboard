import { LockIcon, MessageSquareIcon, PinIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemHeader,
	ItemTitle,
} from "#/components/ui/item";
import { formatRelativeTime } from "#/lib/date";
import { THREAD_TYPE_LABELS } from "../constants";
import type { IForumThreadListItem } from "../types";
import { HiddenBadge } from "./hidden-badge";

const TYPE_VARIANT = {
	question: "info",
	discussion: "neutral",
	announcement: "warning",
} as const;

export function ForumThreadRow({
	thread,
	onSelect,
}: {
	thread: IForumThreadListItem;
	onSelect: (id: number) => void;
}) {
	return (
		<Item asChild>
			<button
				type="button"
				className="w-full text-left"
				onClick={() => onSelect(thread.id)}
			>
				<ItemContent>
					<ItemHeader className="gap-2">
						<ItemTitle className="truncate">{thread.title}</ItemTitle>
						<div className="flex shrink-0 items-center gap-1">
							{thread.isPinned && (
								<PinIcon
									className="size-3.5 text-muted-foreground"
									aria-label="Pinned"
								/>
							)}
							{thread.isLocked && (
								<LockIcon
									className="size-3.5 text-muted-foreground"
									aria-label="Locked"
								/>
							)}
							<Badge variant={TYPE_VARIANT[thread.type]}>
								{THREAD_TYPE_LABELS[thread.type]}
							</Badge>
						</div>
					</ItemHeader>
					<ItemDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
						<span>{thread.author?.name ?? "Learner"}</span>
						<span aria-hidden>·</span>
						<span>{formatRelativeTime(thread.lastActivityAt)}</span>
						<span aria-hidden>·</span>
						<span className="inline-flex items-center gap-1">
							<MessageSquareIcon className="size-3" />
							{thread.replyCount}
						</span>
						{thread.upvoteCount > 0 && (
							<>
								<span aria-hidden>·</span>
								<span>{thread.upvoteCount} upvotes</span>
							</>
						)}
						{thread.section && (
							<Badge variant="neutral">{thread.section.title}</Badge>
						)}
						{thread.isHidden && <HiddenBadge reason={thread.hiddenReason} />}
					</ItemDescription>
				</ItemContent>
			</button>
		</Item>
	);
}
