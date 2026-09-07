import type { ReactNode } from "react";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { cn } from "#/lib/utils";

interface ModuleItemCardProps {
	icon: ReactNode;
	title: ReactNode;
	actions: ReactNode;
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
	children,
	onClick,
	dragHandleProps,
	className,
	isPublished,
	isAdminCreated,
}: ModuleItemCardProps) {
	const isDraft = isPublished === false;
	const hasCreator = isAdminCreated != null;

	return (
		<div
			className={cn(
				"rounded-lg bg-primary/8 transition-colors duration-200 hover:bg-primary/12",
				isDraft && "opacity-70",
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
					className="size-7 rounded-full border border-primary/20 bg-primary/15 font-semibold text-[11px] text-primary"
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
