import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";
import { formatRelativeTime } from "#/lib/date";
import { cn } from "#/lib/utils";

export interface IChatConversation {
	id: string;
	title: string;
	subtitle?: string;
	timestamp?: string;
	badge?: ReactNode;
}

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

export function ChatConversationList({
	conversations,
	selectedId,
	onSelect,
	className,
}: {
	conversations: IChatConversation[];
	selectedId: string | null;
	onSelect: (id: string) => void;
	className?: string;
}) {
	return (
		<ScrollArea className={cn("min-h-0", className)}>
			<ItemGroup className="gap-1 p-2" role="listbox">
				{conversations.map((conversation) => {
					const isActive = conversation.id === selectedId;
					return (
						<Item
							key={conversation.id}
							asChild
							size="sm"
							variant={isActive ? "muted" : "default"}
							className={cn(
								"cursor-pointer transition-colors hover:bg-muted/50",
								isActive && "bg-accent text-accent-foreground",
							)}
						>
							<button
								type="button"
								role="option"
								aria-selected={isActive}
								onClick={() => onSelect(conversation.id)}
							>
								<ItemMedia>
									<Avatar className="size-8">
										<AvatarFallback className="text-xs font-bold">
											{initials(conversation.title)}
										</AvatarFallback>
									</Avatar>
								</ItemMedia>
								<ItemContent>
									<ItemTitle className="w-full justify-between gap-2">
										<span className="truncate">{conversation.title}</span>
										{conversation.timestamp && (
											<span className="shrink-0 font-normal text-muted-foreground">
												{formatRelativeTime(conversation.timestamp)}
											</span>
										)}
									</ItemTitle>
									{conversation.subtitle && (
										<ItemDescription>{conversation.subtitle}</ItemDescription>
									)}
								</ItemContent>
								{conversation.badge}
							</button>
						</Item>
					);
				})}
			</ItemGroup>
		</ScrollArea>
	);
}
