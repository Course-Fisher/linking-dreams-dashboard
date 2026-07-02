import { useQuery } from "@tanstack/react-query";
import { DollarSign, HandCoins, Wallet } from "lucide-react";
import { StatCard, StatCardSkeleton } from "#/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { SettlementHistoryTable } from "#/features/shared/finance/components/settlement-history-table";
import { getInstructorOverviewOptions } from "#/features/shared/finance/queries";

export function InstructorFinanceView() {
	const { data: overview, isLoading } = useQuery(
		getInstructorOverviewOptions(),
	);

	return (
		<div className="py-4 flex flex-col gap-6">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{isLoading ? (
					<>
						<StatCardSkeleton />
						<StatCardSkeleton />
						<StatCardSkeleton />
					</>
				) : (
					<>
						<StatCard
							label="Total Earned"
							value={Number(overview?.totalEarned ?? 0)}
							icon={DollarSign}
							format={(n) => `$${n.toLocaleString()}`}
							hint="All time, from your split"
						/>
						<StatCard
							label="Settled"
							value={Number(overview?.totalSettled ?? 0)}
							icon={HandCoins}
							format={(n) => `$${n.toLocaleString()}`}
							hint="Already released to you"
						/>
						<StatCard
							label="Balance Due"
							value={Number(overview?.balanceDue ?? 0)}
							icon={Wallet}
							format={(n) => `$${n.toLocaleString()}`}
							hint="Awaiting release by admin"
						/>
					</>
				)}
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Settlement History</CardTitle>
				</CardHeader>
				<CardContent>
					<SettlementHistoryTable viewerRole="instructor" />
				</CardContent>
			</Card>
		</div>
	);
}

export default InstructorFinanceView;
