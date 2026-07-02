import { StatCardSkeleton } from "#/components/shared/stat-card";
import { Skeleton } from "#/components/ui/skeleton";
import { cn } from "#/lib/utils";

/**
 * Layout-matching skeleton for the analytics dashboards. Reserves the same
 * space as the loaded view (header → KPI row → charts) so there's no layout
 * shift when data arrives — preferred over a blocking spinner.
 */
export function DashboardSkeleton({
	cards = 5,
	charts = 2,
}: {
	cards?: number;
	charts?: number;
}) {
	return (
		<div className="flex flex-col gap-6 py-4">
			<div className="flex flex-col gap-2">
				<Skeleton className="h-8 w-56" />
				<Skeleton className="h-4 w-72" />
			</div>

			<div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
				{Array.from({ length: cards }, (_, i) => (
					<StatCardSkeleton key={`stat-${i}`} />
				))}
			</div>

			<div
				className={cn(
					"grid gap-4 md:grid-cols-2",
					charts > 2 && "lg:grid-cols-3",
				)}
			>
				{Array.from({ length: charts }, (_, i) => (
					<div
						key={`chart-${i}`}
						className="flex flex-col rounded-xl border bg-card p-6"
					>
						<Skeleton className="h-5 w-32" />
						<Skeleton className="mt-2 h-3 w-40" />
						<Skeleton className="mt-6 h-64 w-full" />
					</div>
				))}
			</div>
		</div>
	);
}
