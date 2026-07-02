import { useQuery } from "@tanstack/react-query";
import { DollarSign, HandCoins, Wallet } from "lucide-react";
import { ListCard } from "#/components/shared/list-card";
import { StatCard, StatCardSkeleton } from "#/components/shared/stat-card";
import { SettlementHistoryTable } from "#/features/shared/finance/components/settlement-history-table";
import { getInstructorOverviewOptions } from "#/features/shared/finance/queries";

export function InstructorFinanceView() {
	const { data: overview, isLoading } = useQuery(
		getInstructorOverviewOptions(),
	);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-6 py-4">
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

			<ListCard title="Settlement History" className="flex-1 py-0">
				<SettlementHistoryTable viewerRole="instructor" />
			</ListCard>
		</div>
	);
}

export default InstructorFinanceView;
