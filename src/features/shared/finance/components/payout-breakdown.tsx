import { InfoIcon } from "lucide-react";
import { Skeleton } from "#/components/ui/skeleton";
import type { IPayoutPreview } from "#/features/shared/finance/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

export function PayoutBreakdown({
	preview,
	isLoading,
	className,
}: {
	preview?: IPayoutPreview;
	isLoading?: boolean;
	className?: string;
}) {
	if (isLoading || !preview) {
		return (
			<div className={cn("flex flex-col gap-2", className)}>
				<Skeleton className="h-5 w-full" />
				<Skeleton className="h-5 w-full" />
				<Skeleton className="h-7 w-full" />
			</div>
		);
	}

	const clawback = Number(preview.clawback);
	const adjustments = Number(preview.adjustments);
	const partlyReleased = Number(preview.partlyReleased ?? 0);
	const payable = Number(preview.payable);

	return (
		<div className={cn("rounded-lg border bg-muted/30 p-4 text-sm", className)}>
			<dl className="flex flex-col gap-2">
				<Row
					label={
						preview.saleCount === 1
							? "1 unpaid sale"
							: `${preview.saleCount} unpaid sales`
					}
					value={`+${formatMoney(preview.sales)}`}
					tone="credit"
				/>

				{clawback > 0 && (
					<Row
						label="Refunds already paid out"
						hint="Reverses sales covered by an earlier payout"
						value={`−${formatMoney(preview.clawback)}`}
						tone="debit"
					/>
				)}

				{adjustments !== 0 && (
					<Row
						label="Manual adjustments"
						value={`${adjustments > 0 ? "+" : "−"}${formatMoney(
							Math.abs(adjustments),
						)}`}
						tone={adjustments > 0 ? "credit" : "debit"}
					/>
				)}

				{partlyReleased > 0 && (
					<Row
						label="Already released in part"
						hint="Earlier partial payments against these sales"
						value={`−${formatMoney(partlyReleased)}`}
						tone="debit"
					/>
				)}

				<div className="mt-1 flex items-baseline justify-between border-t pt-2.5">
					<dt className="font-medium">Payable now</dt>
					<dd
						className={cn(
							"font-bold text-base tabular-nums",
							payable > 0 ? "text-foreground" : "text-muted-foreground",
						)}
					>
						{formatMoney(preview.payable)}
					</dd>
				</div>
			</dl>

			{payable <= 0 && (
				<p className="mt-3 flex items-start gap-1.5 text-muted-foreground text-xs">
					<InfoIcon className="mt-px size-3.5 shrink-0" />
					{clawback > 0
						? "Refunds currently exceed unpaid earnings. The shortfall carries forward and nets off the next payout automatically."
						: "Nothing outstanding, new sales will appear here as they come in."}
				</p>
			)}
		</div>
	);
}

function Row({
	label,
	hint,
	value,
	tone,
}: {
	label: string;
	hint?: string;
	value: string;
	tone: "credit" | "debit";
}) {
	return (
		<div className="flex items-baseline justify-between gap-4">
			<dt className="text-muted-foreground">
				{label}
				{hint && <span className="block text-xs opacity-80">{hint}</span>}
			</dt>
			<dd
				className={cn(
					"shrink-0 tabular-nums",
					tone === "credit" ? "text-success" : "text-destructive",
				)}
			>
				{value}
			</dd>
		</div>
	);
}
