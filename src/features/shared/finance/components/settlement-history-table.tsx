import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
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
import { formatDateTime, formatMoney } from "#/features/shared/finance/utils";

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
				title="No settlements yet"
				description="Released settlements will show up here."
			/>
		);
	}

	return (
		<div className="overflow-x-auto rounded-md border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Amount</TableHead>
						<TableHead>Enrollments covered</TableHead>
						<TableHead>Released by</TableHead>
						<TableHead>Date</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{settlements.map((settlement) => (
						<TableRow key={settlement.id}>
							<TableCell>{formatMoney(settlement.amount)}</TableCell>
							<TableCell>{settlement.enrollmentCount}</TableCell>
							<TableCell>{settlement.releasedBy?.name ?? "-"}</TableCell>
							<TableCell>{formatDateTime(settlement.createdAt)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
