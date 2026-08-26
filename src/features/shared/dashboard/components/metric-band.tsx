import { Link } from "@tanstack/react-router";
import { momTrend, StatFigure } from "#/components/shared/stat-card";
import { cn } from "#/lib/utils";
import type { MonthlyRevenuePoint, StatDef } from "../types";

interface MetricBandProps<T> {
	stats: StatDef<T>[];
	overview: T;
	revenueSeries?: MonthlyRevenuePoint[];
	className?: string;
	tourId?: string | null;
}

export function MetricBand<T>({
	stats,
	overview,
	revenueSeries,
	className,
	tourId = "dashboard-stats",
}: MetricBandProps<T>) {
	return (
		<div
			data-tour={tourId ?? undefined}
			className={cn(
				"grid grid-cols-1 gap-px border-y bg-border sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5",
				className,
			)}
		>
			{stats.map((stat) => {
				const figure = (
					<StatFigure
						label={stat.title}
						value={Number(overview[stat.key] ?? 0)}
						icon={stat.icon}
						format={stat.format}
						hint={stat.hint(overview)}
						trend={stat.revenueTrend ? momTrend(revenueSeries) : undefined}
						urgent={stat.urgent}
						interactive={Boolean(stat.link)}
					/>
				);

				if (!stat.link) {
					return (
						<div
							key={stat.title}
							className="flex flex-col gap-2 bg-card p-3 sm:p-4"
						>
							{figure}
						</div>
					);
				}

				return (
					<Link
						key={stat.title}
						{...stat.link}
						aria-label={`${stat.title}: ${stat.linkLabel ?? "show all"}`}
						className="group flex flex-col gap-2 bg-card p-3 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset sm:p-4"
					>
						{figure}
					</Link>
				);
			})}
		</div>
	);
}
