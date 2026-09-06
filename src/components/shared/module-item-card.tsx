import type { ReactNode } from "react";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	PUBLISH_MEDIA,
	PUBLISH_ROW,
	publishStyle,
} from "#/features/shared/courses/components/publish-styles";
import { cn } from "#/lib/utils";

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
	const toned = isPublished != null;
	const tone = publishStyle(isPublished);
	const hasCreator = isAdminCreated != null;

	return (
		<div
			className={cn(
				"rounded-lg border transition-colors duration-200",
				toned
					? PUBLISH_ROW[tone]
					: "border-muted-foreground/25 bg-linear-to-r from-muted-foreground/15 to-transparent hover:border-muted-foreground/50 hover:from-muted-foreground/25",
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
						"size-7 rounded-full border font-semibold text-[11px]",
						toned
							? PUBLISH_MEDIA[tone]
							: "border-muted-foreground/40 bg-muted text-muted-foreground",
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
				<div className="max-h-48 overflow-y-auto border-t px-3 py-2.5 text-xs/relaxed text-muted-foreground">
					{children}
				</div>
			)}
		</div>
	);
}
