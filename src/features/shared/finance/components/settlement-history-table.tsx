import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { TableShell } from "#/components/shared/table/table-shell";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { getSettlementsOptions } from "#/features/shared/finance/queries";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

export function SettlementHistoryTable({
	viewerRole,
	instructorId,
}: {
	viewerRole: "admin" | "instructor";
	instructorId?: string;
}) {
	const { data, isLoading } = useQuery(
		getSettlementsOptions(viewerRole, instructorId),
	);
	const settlements = data?.data ?? [];

	if (isLoading) {
		return (
			<LoadingState art={<FinanceEmptyArt />} text="Loading settlements…" />
		);
	}

	if (settlements.length === 0) {
		return (
			<EmptyState
				art={<FinanceEmptyArt />}
				title="No settlements yet, released ones will show up here."
			/>
		);
	}

	return (
		<TableShell>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Settlement</TableHead>
						<TableHead>Covered</TableHead>
						<TableHead className="text-right">Paid</TableHead>
						<TableHead>Released by</TableHead>
						<TableHead>Date</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{settlements.map((settlement) => {
						const clawback = Number(settlement.clawback);
						return (
							<TableRow key={settlement.id}>
								<TableCell className="font-medium">#{settlement.id}</TableCell>
								<TableCell>
									<div className="flex flex-col">
										<span>
											{settlement.saleCount}{" "}
											{settlement.saleCount === 1 ? "sale" : "sales"} ·{" "}
											{formatMoney(settlement.sales)}
										</span>
										{clawback > 0 && (
											<span className="text-destructive text-xs">
												less {formatMoney(settlement.clawback)} refunded
											</span>
										)}
									</div>
								</TableCell>
								<TableCell className="text-right font-medium tabular-nums">
									{formatMoney(settlement.amount)}
								</TableCell>
								<TableCell>{settlement.releasedBy?.name ?? "-"}</TableCell>
								<TableCell className="whitespace-nowrap">
									{formatDateTime(settlement.createdAt)}
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableShell>
	);
}
