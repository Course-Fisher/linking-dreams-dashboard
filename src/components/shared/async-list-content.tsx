import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/course-illustrations";
import { cn } from "#/lib/utils";

interface AsyncListContentProps {
	isLoading: boolean;
	isEmpty: boolean;
	className?: string;
	emptyArt?: ReactNode;
	emptyIcon?: ReactNode;
	emptyTitle: string;
	emptyDescription: string;
	emptyAction?: ReactNode;
	children: ReactNode;
}

export function AsyncListContent({
	isLoading,
	isEmpty,
	className,
	emptyArt,
	emptyIcon,
	emptyTitle,
	emptyDescription,
	emptyAction,
	children,
}: AsyncListContentProps) {
	if (isLoading) {
		return (
			<EmptyState
				className={cn(
					"py-10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500",
					className,
				)}
				art={<LoadingArt />}
				title="Loading…"
				description="Just a moment."
			/>
		);
	}

	if (isEmpty) {
		return (
			<EmptyState
				className={cn(
					"py-10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-500",
					className,
				)}
				art={emptyArt}
				icon={emptyIcon}
				title={emptyTitle}
				description={emptyDescription}
				action={emptyAction}
			/>
		);
	}

	return <>{children}</>;
}
