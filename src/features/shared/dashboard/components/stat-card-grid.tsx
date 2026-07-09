import { momTrend, StatCard } from "#/components/shared/stat-card";
import type { MonthlyRevenuePoint, StatDef } from "../types";

interface StatCardGridProps<T> {
	/** Tile definitions, in display order. */
	stats: StatDef<T>[];
	/** Overview object the tiles read their values/hints from. */
	overview: T;
	/** Monthly revenue series powering the revenue tile's trend + sparkline. */
	revenueSeries?: MonthlyRevenuePoint[];
}

/**
 * Config-driven KPI grid shared by every role dashboard. Renders a responsive,
 * staggered-entrance grid of `StatCard`s from a `StatDef[]` — roles supply the
 * config and the overview data, this owns the layout, the count-up entrance
 * animation, and wiring the revenue tile's trend/sparkline.
 */
export function StatCardGrid<T>({
	stats,
	overview,
	revenueSeries,
}: StatCardGridProps<T>) {
	return (
		<div
			data-tour="dashboard-stats"
			className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
		>
			{stats.map((stat, i) => (
				<StatCard
					key={stat.title}
					label={stat.title}
					value={Number(overview[stat.key] ?? 0)}
					icon={stat.icon}
					format={stat.format}
					hint={stat.hint(overview)}
					trend={stat.revenueTrend ? momTrend(revenueSeries) : undefined}
					series={
						stat.revenueTrend
							? revenueSeries?.map((m) => Number(m.amount))
							: undefined
					}
					className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:[animation-fill-mode:both]"
					style={{ animationDelay: `${i * 50}ms` }}
				/>
			))}
		</div>
	);
}
