import type { ReactNode } from "react";
import { MessagesSquareIcon } from "lucide-react";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { cn } from "#/lib/utils";

export function ChatLayout({
	list,
	children,
	className,
}: {
	list: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"grid min-h-0 grid-cols-1 grid-rows-[minmax(0,12rem)_minmax(0,1fr)] overflow-hidden rounded-md border md:grid-cols-[20rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]",
				className,
			)}
		>
			<div className="flex min-h-0 flex-col overflow-hidden border-b md:border-r md:border-b-0">
				{list}
			</div>
			<div className="flex min-h-0 min-w-0 flex-col overflow-hidden">{children}</div>
		</div>
	);
}

export function ChatEmptyPane({
	title = "No conversation selected",
	description,
}: {
	title?: string;
	description?: string;
}) {
	return (
		<Empty className="flex-1">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<MessagesSquareIcon />
				</EmptyMedia>
				<EmptyTitle>{title}</EmptyTitle>
				{description && <EmptyDescription>{description}</EmptyDescription>}
			</EmptyHeader>
		</Empty>
	);
}
