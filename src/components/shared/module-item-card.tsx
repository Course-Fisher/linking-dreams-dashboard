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

interface ModuleItemCardProps {
	icon: ReactNode;
	title: ReactNode;
	badges?: ReactNode;
	actions: ReactNode;
	description?: ReactNode;
	children?: ReactNode;
	onClick?: () => void;
	dragHandleProps?: Record<string, unknown>;
	className?: string;
}

export function ModuleItemCard({
	icon,
	title,
	badges,
	actions,
	description,
	children,
	onClick,
	dragHandleProps,
	className,
}: ModuleItemCardProps) {
	return (
		<div className={cn("rounded-lg border", className)} {...dragHandleProps}>
			<Item className="border-none">
				<ItemMedia variant="icon">{icon}</ItemMedia>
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
						{badges}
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
