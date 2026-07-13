import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { cn } from "#/lib/utils";

interface AnalyticsSectionProps {
	title?: string;
	hasData?: boolean;
	emptyArt?: ReactNode;
	emptyTitle?: string;
	gridClassName?: string;
	children: ReactNode;
}

export function AnalyticsSection({
	title = "Analytics",
	hasData = true,
	emptyArt,
	emptyTitle = "No analytics yet, trends appear once activity comes in.",
	gridClassName = "md:grid-cols-2",
	children,
}: AnalyticsSectionProps) {
	return (
		<section
			data-tour="dashboard-analytics"
			className="flex min-h-0 flex-1 flex-col gap-4"
		>
			<h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
			{hasData ? (
				<div
					className={cn(
						"grid min-h-0 flex-1 auto-rows-fr gap-4",
						gridClassName,
					)}
				>
					{children}
				</div>
			) : (
				<div className="rounded-xl border bg-card">
					<EmptyState className="py-12" art={emptyArt} title={emptyTitle} />
				</div>
			)}
		</section>
	);
}
