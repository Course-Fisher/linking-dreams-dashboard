import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Bubble, BubbleContent, BubbleGroup } from "#/components/ui/bubble";
import { Marker, MarkerContent } from "#/components/ui/marker";
import {
	Message,
	MessageAvatar,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import {
	MessageScroller,
	MessageScrollerButton,
	MessageScrollerContent,
	MessageScrollerItem,
	MessageScrollerProvider,
	MessageScrollerViewport,
} from "#/components/ui/message-scroller";
import { formatTime } from "#/lib/date";
import { cn } from "#/lib/utils";
import { groupMessages, type IChatMessage } from "./group-messages";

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

export function ChatThread({
	messages,
	className,
	emptyState,
}: {
	messages: IChatMessage[];
	className?: string;
	emptyState?: ReactNode;
}) {
	if (messages.length === 0 && emptyState) {
		return (
			<div
				className={cn(
					"flex min-h-0 flex-1 items-center justify-center rounded-md border",
					className,
				)}
			>
				{emptyState}
			</div>
		);
	}

	const items = groupMessages(messages);
	const lastKey = items.at(-1)?.key;

	return (
		<MessageScrollerProvider>
			<MessageScroller className={cn("rounded-md border", className)}>
				<MessageScrollerViewport>
					<MessageScrollerContent className="gap-1 p-3">
						{items.map((item) => {
							if (item.kind === "day") {
								return (
									<MessageScrollerItem key={item.key}>
										<Marker variant="separator" className="py-2">
											<MarkerContent>{item.label}</MarkerContent>
										</Marker>
									</MessageScrollerItem>
								);
							}

							const { message, isFirstOfRun, isLastOfRun } = item;
							return (
								<MessageScrollerItem
									key={item.key}
									scrollAnchor={item.key === lastKey}
								>
									<Message
										align={message.isOwn ? "end" : "start"}
										className={cn(isFirstOfRun && "mt-3 first:mt-0")}
									>
										<MessageAvatar
											className={cn(!isLastOfRun && "invisible")}
										>
											<Avatar className="size-8">
												{message.authorImage && (
													<AvatarImage
														src={message.authorImage}
														alt={message.authorName}
													/>
												)}
												<AvatarFallback className="text-xs font-bold">
													{initials(message.authorName)}
												</AvatarFallback>
											</Avatar>
										</MessageAvatar>

										<MessageContent>
											{isFirstOfRun && (
												<MessageHeader className="gap-1.5">
													<span className="truncate">{message.authorName}</span>
													{message.headerExtra}
												</MessageHeader>
											)}
											<BubbleGroup>
												<Bubble
													variant={
														message.variant ??
														(message.isOwn ? "tinted" : "muted")
													}
													align={message.isOwn ? "end" : "start"}
												>
													<BubbleContent>{message.body}</BubbleContent>
												</Bubble>
											</BubbleGroup>
											{isLastOfRun && (
												<MessageFooter className="gap-2">
													<span>{formatTime(message.createdAt)}</span>
													{message.footer}
												</MessageFooter>
											)}
										</MessageContent>
									</Message>
								</MessageScrollerItem>
							);
						})}
					</MessageScrollerContent>
				</MessageScrollerViewport>
				<MessageScrollerButton />
			</MessageScroller>
		</MessageScrollerProvider>
	);
}
