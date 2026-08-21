import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import {
	ResponsiveSheet,
	ResponsiveSheetContent,
	ResponsiveSheetDescription,
	ResponsiveSheetHeader,
	ResponsiveSheetTitle,
} from "#/components/shared/responsive-sheet";
import { DataTable } from "#/components/shared/table/data-table";
import { getFinanceColumns } from "#/features/admin/finance/components/balance-columns";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { PayoutBreakdown } from "#/features/shared/finance/components/payout-breakdown";
import { SettlementHistoryTable } from "#/features/shared/finance/components/settlement-history-table";
import {
	getInstructorBalancesOptions,
	getPayoutPreviewOptions,
} from "#/features/shared/finance/queries";
import type { IInstructorBalance } from "#/features/shared/finance/types";
import { formatMoney } from "#/lib/format";

export function AdminFinanceView() {
	const { data, isLoading } = useQuery(getInstructorBalancesOptions());
	const [selected, setSelected] = useState<IInstructorBalance | null>(null);

	const balances = data?.data ?? [];
	const columns = getFinanceColumns((balance) => setSelected(balance));

	const totalDue = balances.reduce(
		(sum, balance) => sum + Math.max(Number(balance.balanceDue), 0),
		0,
	);
	const dueCount = balances.filter(
		(balance) => Number(balance.balanceDue) > 0,
	).length;

	return (
		<>
			<ListCard
				title="Finance"
				description="Each instructor's account, earned, paid out, and due."
				meta={
					balances.length > 0 && (
						<span className="text-muted-foreground text-xs">
							{formatMoney(totalDue)} outstanding across {dueCount}{" "}
							{dueCount === 1 ? "account" : "accounts"}
						</span>
					)
				}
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

			<ResponsiveSheet
				open={!!selected}
				onOpenChange={(open) => !open && setSelected(null)}
			>
				<ResponsiveSheetContent className="sm:max-w-lg">
					<ResponsiveSheetHeader>
						<ResponsiveSheetTitle>{selected?.name}</ResponsiveSheetTitle>
						<ResponsiveSheetDescription>
							Outstanding balance and payout history
						</ResponsiveSheetDescription>
					</ResponsiveSheetHeader>
					{selected && <AccountSheet balance={selected} />}
				</ResponsiveSheetContent>
			</ResponsiveSheet>
		</>
	);
}

function AccountSheet({ balance }: { balance: IInstructorBalance }) {
	const { data: preview, isLoading } = useQuery(
		getPayoutPreviewOptions("admin", balance.instructorId),
	);

	return (
		<div className="flex flex-col gap-6 overflow-y-auto px-4 pb-4">
			<section className="flex flex-col gap-2">
				<h3 className="font-medium text-sm">Next payout</h3>
				<PayoutBreakdown preview={preview} isLoading={isLoading} />
			</section>

			<section className="flex flex-col gap-2">
				<h3 className="font-medium text-sm">Payout history</h3>
				<SettlementHistoryTable
					viewerRole="admin"
					instructorId={balance.instructorId}
				/>
			</section>
		</div>
	);
}

export default AdminFinanceView;
