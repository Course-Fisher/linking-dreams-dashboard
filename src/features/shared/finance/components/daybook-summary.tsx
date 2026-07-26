import { Skeleton } from "#/components/ui/skeleton";
import type { IDaybookSummary } from "#/features/shared/finance/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

const SKELETON_TILES = ["gross", "share", "refunded", "paid"];

interface Tile {
	label: string;
	value: string;
	hint: string;
	tone?: "credit" | "debit";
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
	if (isLoading || !summary) {
		return (
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{SKELETON_TILES.map((tile) => (
					<Skeleton key={tile} className="h-[74px] rounded-lg" />
				))}
			</div>
		);
	}

	const tiles: Tile[] = [
		{
			label: "Gross sales",
			value: formatMoney(summary.grossSales),
			hint: `${summary.entryCount} ${summary.entryCount === 1 ? "entry" : "entries"} in range`,
		},
		{
			label: viewerRole === "admin" ? "Instructor share" : "Earned",
			value: formatMoney(summary.earned),
			hint:
				viewerRole === "admin"
					? `Platform keeps ${formatMoney(summary.platformShare)}`
					: "Your split of gross sales",
			tone: "credit",
		},
		{
			label: "Refunded",
			value: formatMoney(summary.refunds),
			hint: "Reversed out of earnings",
			tone: "debit",
		},
		{
			label: "Paid out",
			value: formatMoney(summary.payouts),
			hint:
				viewerRole === "admin"
					? "Released to instructors in range"
					: "Released to you in range",
			tone: "debit",
		},
	];

	return (
		<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
			{tiles.map((tile) => (
				<div key={tile.label} className="rounded-lg border bg-card p-3">
					<p className="text-muted-foreground text-xs">{tile.label}</p>
					<p
						className={cn(
							"mt-0.5 font-semibold text-lg tabular-nums",
							tile.tone === "credit" && "text-success",
							tile.tone === "debit" && "text-destructive",
						)}
					>
						{tile.value}
					</p>
					<p className="mt-0.5 text-muted-foreground text-xs">{tile.hint}</p>
				</div>
			))}
		</div>
	);
}
