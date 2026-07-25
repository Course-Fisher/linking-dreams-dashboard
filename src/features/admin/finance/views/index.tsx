import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/components/ui/sheet";
import { getFinanceColumns } from "#/features/admin/finance/components/balance-columns";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { SettlementHistoryTable } from "#/features/shared/finance/components/settlement-history-table";
import { getInstructorBalancesOptions } from "#/features/shared/finance/queries";
import type { IInstructorBalance } from "#/features/shared/finance/types";

export function AdminFinanceView() {
	const { data, isLoading } = useQuery(getInstructorBalancesOptions());
	const [selected, setSelected] = useState<IInstructorBalance | null>(null);

	const balances = data?.data ?? [];
	const columns = getFinanceColumns((balance) => setSelected(balance));

	return (
		<>
			<ListCard
				title="Finance"
				description="Each instructor's balance, earned, settled, and due."
				isLoading={isLoading}
				isEmpty={balances.length === 0}
				loading={
					<LoadingState
						art={<FinanceEmptyArt />}
						text="Loading finance data…"
					/>
				}
				empty={
					<EmptyState
						art={<FinanceEmptyArt />}
						title="No finance data yet, it'll appear once courses start selling."
					/>
				}
			>
				<DataTable
					columns={columns}
					data={balances}
					searchKey="name"
					searchPlaceholder="Search instructors..."
				/>
			</ListCard>

			<Sheet
				open={!!selected}
				onOpenChange={(open) => !open && setSelected(null)}
			>
				<SheetContent className="sm:max-w-lg">
					<SheetHeader>
						<SheetTitle>{selected?.name}</SheetTitle>
						<SheetDescription>Settlement history</SheetDescription>
					</SheetHeader>
					<div className="px-4">
						{selected && (
							<SettlementHistoryTable
								viewerRole="admin"
								instructorId={selected.instructorId}
							/>
						)}
					</div>
				</SheetContent>
			</Sheet>
		</>
	);
}

export default AdminFinanceView;
