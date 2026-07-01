import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/course-illustrations";
import { cn } from "#/lib/utils";

interface AsyncListContentProps {
	isLoading: boolean;
	isEmpty: boolean;
	/** Extra classes for the loading/empty states, e.g. `px-4` when the parent CardContent has no padding of its own. */
	className?: string;
	emptyArt?: ReactNode;
	emptyIcon?: ReactNode;
	emptyTitle: string;
	emptyDescription: string;
	emptyAction?: ReactNode;
	children: ReactNode;
}

/**
 * Loading (generic animated illustration) → empty state (the tab's own
 * illustration) → the actual list. Shared across the course-builder's list
 * tabs (curriculum, resources, announcements, quizzes, Q&A) so each only
 * wires up its own empty-state art/copy/list.
 */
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
