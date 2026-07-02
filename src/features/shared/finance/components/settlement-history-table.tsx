import { useQuery } from "@tanstack/react-query";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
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
			<div className="flex min-h-[120px] items-center justify-center">
				<Spinner className="size-6" />
			</div>
		);
	}

	if (settlements.length === 0) {
		return (
			<div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
				No settlements released yet.
			</div>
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
							<TableCell>{settlement.releasedBy?.name ?? "—"}</TableCell>
							<TableCell>{formatDateTime(settlement.createdAt)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
