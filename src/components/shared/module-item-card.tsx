import type { ReactNode } from "react";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { cn } from "#/lib/utils";

interface ModuleItemCardProps {
	icon: ReactNode;
	title: ReactNode;
	badges?: ReactNode;
	actions: ReactNode;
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
	children,
	onClick,
	dragHandleProps,
	className,
}: ModuleItemCardProps) {
	return (
		<Card className={cn("gap-2 py-3", className)} {...dragHandleProps}>
			<CardHeader>
				<CardTitle className="flex min-w-0 items-center gap-1.5">
					{icon}
					{onClick ? (
						<button
							type="button"
							onClick={onClick}
							className="truncate text-left hover:underline"
						>
							{title}
						</button>
					) : (
						<span className="truncate">{title}</span>
					)}
					{badges}
				</CardTitle>
				<CardAction className="flex items-center gap-1">{actions}</CardAction>
			</CardHeader>
			{children && (
				<CardContent className="max-h-48 overflow-y-auto text-sm text-muted-foreground">
					{children}
				</CardContent>
			)}
		</Card>
	);
}
