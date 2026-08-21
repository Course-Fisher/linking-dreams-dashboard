import { momTrend, StatCard } from "#/components/shared/stat-card";
import { cn } from "#/lib/utils";
import type { MonthlyRevenuePoint, StatDef } from "../types";

interface StatCardGridProps<T> {
	stats: StatDef<T>[];
	overview: T;
	revenueSeries?: MonthlyRevenuePoint[];
	className?: string;
	animationOffset?: number;
	tourId?: string | null;
}

export function StatCardGrid<T>({
	stats,
	overview,
	revenueSeries,
	className,
	animationOffset = 0,
	tourId = "dashboard-stats",
}: StatCardGridProps<T>) {
	return (
		<div
			data-tour={tourId ?? undefined}
			className={cn(
				"grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5",
				className,
			)}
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
					link={stat.link}
					linkLabel={stat.linkLabel}
					urgent={stat.urgent}
					tone={stat.tone}
					className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:[animation-fill-mode:both]"
					style={{ animationDelay: `${(animationOffset + i) * 50}ms` }}
				/>
			))}
		</div>
	);
}
