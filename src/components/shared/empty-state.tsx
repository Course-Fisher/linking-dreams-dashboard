import type { ReactNode } from "react";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { cn } from "#/lib/utils";

interface EmptyStateProps {
	art?: ReactNode;
	icon?: ReactNode;
	title: string;
	description?: string;
	action?: ReactNode;
	className?: string;
}

export function EmptyState({
	art,
	icon,
	title,
	description,
	action,
	className,
}: EmptyStateProps) {
	return (
		<Empty className={cn("border-none", className)}>
			<EmptyHeader>
				{art ? (
					<EmptyMedia>{art}</EmptyMedia>
				) : icon ? (
					<EmptyMedia variant="icon">{icon}</EmptyMedia>
				) : null}
				<EmptyTitle>{title}</EmptyTitle>
				{description && <EmptyDescription>{description}</EmptyDescription>}
			</EmptyHeader>
			{action && <EmptyContent>{action}</EmptyContent>}
		</Empty>
	);
}
