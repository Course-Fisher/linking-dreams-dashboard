import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { cn } from "#/lib/utils";

interface AnalyticsSectionProps {
	/** Section heading; defaults to "Analytics". */
	title?: string;
	/** When false, render `empty` instead of the chart grid. Defaults to true. */
	hasData?: boolean;
	/** Empty-state art shown when `hasData` is false. */
	emptyArt?: ReactNode;
	/** Empty-state title shown when `hasData` is false. */
	emptyTitle?: string;
	/** Grid column classes for the chart area. */
	gridClassName?: string;
	/** Chart cards. */
	children: ReactNode;
}

/**
 * "Analytics" block shared by role dashboards: a labelled heading over a
 * responsive grid of chart cards, with a first-class empty state for roles
 * (e.g. a brand-new instructor) that have no trends to plot yet.
 */
export function AnalyticsSection({
	title = "Analytics",
	hasData = true,
	emptyArt,
	emptyTitle = "No analytics yet — trends appear once activity comes in.",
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
