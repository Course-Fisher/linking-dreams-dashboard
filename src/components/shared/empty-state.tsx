import type { ReactNode } from "react";
import {
	Empty,
	EmptyContent,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { cn } from "#/lib/utils";

interface EmptyStateProps {
	art?: ReactNode;
	icon?: ReactNode;
	title: string;
	action?: ReactNode;
	className?: string;
}

export function EmptyState({
	art,
	icon,
	title,
	action,
	className,
}: EmptyStateProps) {
	return (
		<Empty className={cn("border-none", className)}>
			<EmptyHeader>
				{art ? (
					<EmptyMedia className="hidden lg:flex">{art}</EmptyMedia>
				) : icon ? (
					<EmptyMedia variant="icon">{icon}</EmptyMedia>
				) : null}
				<EmptyTitle>{title}</EmptyTitle>
			</EmptyHeader>
			{action && <EmptyContent>{action}</EmptyContent>}
		</Empty>
	);
}
