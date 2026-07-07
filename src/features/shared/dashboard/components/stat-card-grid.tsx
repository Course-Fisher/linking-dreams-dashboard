import { momTrend, StatCard } from "#/components/shared/stat-card";
import type { MonthlyRevenuePoint, StatDef } from "../types";

interface StatCardGridProps<T> {
	stats: StatDef<T>[];
	overview: T;
	revenueSeries?: MonthlyRevenuePoint[];
}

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
