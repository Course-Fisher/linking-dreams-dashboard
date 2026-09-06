import type { ReactNode } from "react";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { cn } from "#/lib/utils";

const ROW_TONE = {
	published: "bg-success-soft/70",
	draft: "bg-warning-soft/70",
	none: "bg-muted",
} as const;

const MEDIA_TONE = {
	published:
		"border border-success-soft-foreground/30 bg-success-soft text-success-soft-foreground",
	draft:
		"border border-warning-soft-foreground/30 bg-warning-soft text-warning-soft-foreground",
	none: "border border-border bg-background text-muted-foreground",
} as const;

interface ModuleItemCardProps {
	icon: ReactNode;
	title: ReactNode;
	actions: ReactNode;
	description?: ReactNode;
	children?: ReactNode;
	onClick?: () => void;
	dragHandleProps?: Record<string, unknown>;
	className?: string;
	isPublished?: boolean | null;
	isAdminCreated?: boolean | null;
}

export function ModuleItemCard({
	icon,
	title,
	actions,
	description,
	children,
	onClick,
	dragHandleProps,
	className,
	isPublished,
	isAdminCreated,
}: ModuleItemCardProps) {
	const tone =
		isPublished == null ? "none" : isPublished ? "published" : "draft";
	const hasCreator = isAdminCreated != null;

	return (
		<div
			className={cn(
				"rounded-lg transition-colors duration-200",
				ROW_TONE[tone],
				className,
			)}
			{...dragHandleProps}
		>
			<Item className="border-none bg-transparent">
				<ItemMedia
					variant="icon"
					title={
						hasCreator
							? isAdminCreated
								? "Created by an admin"
								: "Created by the instructor"
							: undefined
					}
					aria-label={
						hasCreator ? (isAdminCreated ? "Admin" : "Instructor") : undefined
					}
					className={cn(
						"size-7 rounded-full font-semibold text-[11px]",
						MEDIA_TONE[tone],
					)}
				>
					{hasCreator ? (isAdminCreated ? "A" : "I") : icon}
				</ItemMedia>
				<ItemContent>
					<ItemTitle className="min-w-0">
						{onClick ? (
							<button
								type="button"
								onClick={onClick}
								className="min-w-0 truncate text-left hover:underline"
							>
								{title}
							</button>
						) : (
							<span className="truncate">{title}</span>
						)}
					</ItemTitle>
					{description && <ItemDescription>{description}</ItemDescription>}
				</ItemContent>
				<ItemActions>{actions}</ItemActions>
			</Item>
			{children && (
				<div className="max-h-48 overflow-y-auto border-t border-foreground/10 px-3 py-2.5 text-xs/relaxed text-muted-foreground">
					{children}
				</div>
			)}
		</div>
	);
}
