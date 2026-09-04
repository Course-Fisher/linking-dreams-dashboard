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
	pendingLabel,
}: {
	messages: IChatMessage[];
	className?: string;
	emptyState?: ReactNode;
	pendingLabel?: string;
}) {
	if (messages.length === 0 && !pendingLabel && emptyState) {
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
	const lastKey = pendingLabel ? undefined : items.at(-1)?.key;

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

							const lastMessage = item.messages.at(-1) as IChatMessage;

							return (
								<MessageScrollerItem
									key={item.key}
									scrollAnchor={item.key === lastKey}
								>
									<Message
										align={item.isOwn ? "end" : "start"}
										className="mt-3 first:mt-0"
									>
										<MessageAvatar>
											<Avatar className="size-8">
												{item.authorImage && (
													<AvatarImage
														src={item.authorImage}
														alt={item.authorName}
													/>
												)}
												<AvatarFallback className="text-xs font-bold">
													{initials(item.authorName)}
												</AvatarFallback>
											</Avatar>
										</MessageAvatar>

										<MessageContent>
											<MessageHeader className="gap-1.5">
												<span className="truncate">{item.authorName}</span>
											</MessageHeader>

											<BubbleGroup>
												{item.messages.map((message) => (
													<div
														key={message.id}
														className="group/row flex flex-col gap-1"
													>
														<Bubble
															variant={
																message.variant ??
																(item.isOwn ? "tinted" : "muted")
															}
															align={item.isOwn ? "end" : "start"}
														>
															<BubbleContent>
																{message.headerExtra && (
																	<div className="mb-1 flex">
																		{message.headerExtra}
																	</div>
																)}
																{message.body}
															</BubbleContent>
														</Bubble>
														{message.footer && (
															<MessageFooter className="gap-2">
																{message.footer}
															</MessageFooter>
														)}
													</div>
												))}
											</BubbleGroup>

											<MessageFooter className="gap-2">
												<span>{formatTime(lastMessage.createdAt)}</span>
											</MessageFooter>
										</MessageContent>
									</Message>
								</MessageScrollerItem>
							);
						})}

						{pendingLabel && (
							<MessageScrollerItem key="pending" scrollAnchor>
								<div className="mt-3 flex items-center gap-2 px-3 py-1 text-sm first:mt-0">
									<span className="shimmer font-medium">{pendingLabel}</span>
								</div>
							</MessageScrollerItem>
						)}
					</MessageScrollerContent>
				</MessageScrollerViewport>
				<MessageScrollerButton />
			</MessageScroller>
		</MessageScrollerProvider>
	);
}
