import { Skeleton } from "#/components/ui/skeleton";
import type { IDaybookSummary } from "#/features/shared/finance/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

interface Tile {
	label: string;
	value?: string;
	hint?: string;
	tone?: "credit" | "debit";
}

function tiles(
	viewerRole: "admin" | "instructor",
	summary?: IDaybookSummary,
): Tile[] {
	return [
		{
			label: "Gross sales",
			value: summary && formatMoney(summary.grossSales),
			hint:
				summary &&
				`${summary.entryCount} ${summary.entryCount === 1 ? "entry" : "entries"} in range`,
		},
		{
			label: viewerRole === "admin" ? "Instructor share" : "Earned",
			value: summary && formatMoney(summary.earned),
			hint:
				viewerRole === "admin"
					? summary && `Platform keeps ${formatMoney(summary.platformShare)}`
					: "Your split of gross sales",
			tone: "credit",
		},
		{
			label: "Refunded",
			value: summary && formatMoney(summary.refunds),
			hint: "Reversed out of earnings",
			tone: "debit",
		},
		{
			label: "Paid out",
			value: summary && formatMoney(summary.payouts),
			hint:
				viewerRole === "admin"
					? "Released to instructors in range"
					: "Released to you in range",
			tone: "debit",
		},
	];
}

export function DaybookSummary({
	summary,
	isLoading,
	viewerRole,
}: {
	summary?: IDaybookSummary;
	isLoading?: boolean;
	viewerRole: "admin" | "instructor";
}) {
	const pending = isLoading || !summary;

	return (
		<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
			{tiles(viewerRole, pending ? undefined : summary).map((tile) => (
				<div key={tile.label} className="rounded-lg border bg-card p-3">
					<p className="text-muted-foreground text-xs">{tile.label}</p>

					{tile.value ? (
						<p
							className={cn(
								"mt-0.5 font-semibold text-lg tabular-nums",
								tile.tone === "credit" && "text-success",
								tile.tone === "debit" && "text-destructive",
							)}
						>
							{tile.value}
						</p>
					) : (
						<div className="mt-0.5 flex h-7 items-center">
							<Skeleton className="h-5 w-24" />
						</div>
					)}

					{tile.hint ? (
						<p className="mt-0.5 text-muted-foreground text-xs">{tile.hint}</p>
					) : (
						<div className="mt-0.5 flex h-4 items-center">
							<Skeleton className="h-3 w-32" />
						</div>
					)}
				</div>
			))}
		</div>
	);
}
