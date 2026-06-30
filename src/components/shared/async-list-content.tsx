import type { ReactNode } from "react";
import {
	ErrorArt,
	LoadingArt,
} from "#/components/shared/course-illustrations";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

interface AsyncListContentProps {
	isLoading: boolean;
	isEmpty: boolean;
	isError?: boolean;
	onRetry?: () => void;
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
	isError,
	onRetry,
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

	if (isError) {
		return (
			<EmptyState
				className={cn(
					"py-10 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500",
					className,
				)}
				art={<ErrorArt />}
				title="Something went wrong"
				description="We couldn't load this. Please try again."
				action={
					onRetry && (
						<Button variant="outline" onClick={onRetry}>
							Try again
						</Button>
					)
				}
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
