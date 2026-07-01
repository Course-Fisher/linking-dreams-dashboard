import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/components/ui/sheet";
import { getFinanceColumns } from "#/features/admin/finance/components/balance-columns";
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
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Finance</CardTitle>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<LoadingState
								className="min-h-[200px]"
								glyph={featureGlyphs.finance}
								label="Loading finance data"
							/>
						) : (
							<DataTable
								columns={columns}
								data={balances}
								searchKey="name"
								searchPlaceholder="Search instructors..."
							/>
						)}
					</CardContent>
				</Card>
			</div>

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
