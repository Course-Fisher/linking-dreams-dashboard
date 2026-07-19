import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

interface InlineSectionProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	isLoading?: boolean;
	isEmpty?: boolean;
	loadingText?: string;
	emptyText?: string;
	className?: string;
	children: ReactNode;
}

export function InlineSection({
	title,
	description,
	action,
	isLoading,
	isEmpty,
	loadingText = "Loading…",
	emptyText = "Nothing here yet.",
	className,
	children,
}: InlineSectionProps) {
	return (
		<div className={cn("flex flex-col gap-3", className)}>
			<div className="flex items-center justify-between gap-2">
				<div>
					<h3 className="text-sm font-bold">{title}</h3>
					{description && (
						<p className="text-xs text-muted-foreground">{description}</p>
					)}
				</div>
				{action}
			</div>
			{isLoading ? (
				<p className="text-xs text-muted-foreground">{loadingText}</p>
			) : isEmpty ? (
				<p className="text-xs text-muted-foreground">{emptyText}</p>
			) : (
				children
			)}
		</div>
	);
}
