import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	CoinsIcon,
	HandCoinsIcon,
	ReceiptTextIcon,
	WalletIcon,
} from "lucide-react";
import { ListCard } from "#/components/shared/list-card";
import { StatCard, StatCardSkeleton } from "#/components/shared/stat-card";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { PayoutBreakdown } from "#/features/shared/finance/components/payout-breakdown";
import { SettlementHistoryTable } from "#/features/shared/finance/components/settlement-history-table";
import {
	getInstructorOverviewOptions,
	getPayoutPreviewOptions,
} from "#/features/shared/finance/queries";
import { formatMoney } from "#/lib/format";

export function InstructorFinanceView() {
	const { data: overview, isLoading } = useQuery(
		getInstructorOverviewOptions(),
	);
	const { data: preview, isLoading: isPreviewLoading } = useQuery(
		getPayoutPreviewOptions("instructor"),
	);

	const balanceDue = Number(overview?.balanceDue ?? 0);
	const refunded = Number(overview?.totalRefunded ?? 0);

	return (
		<ListCard
			title="Finance"
			description="Your earnings, what's owed to you, and every payment released."
			action={
				<div className="flex gap-2">
					<Button size="sm" variant="outline" asChild>
						<Link to="/instructor/finance/earnings">Student transactions</Link>
					</Button>
					<Button size="sm" variant="outline" asChild>
						<Link to="/instructor/finance/balance-history">
							Balance history
						</Link>
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-6 py-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{isLoading ? (
						<>
							<StatCardSkeleton />
							<StatCardSkeleton />
							<StatCardSkeleton />
							<StatCardSkeleton />
						</>
					) : (
						<>
							<StatCard
								label="Total sales"
								value={Number(overview?.grossSales ?? 0)}
								icon={ReceiptTextIcon}
								format={formatMoney}
								hint={`${overview?.salesCount ?? 0} transactions · platform share ${formatMoney(overview?.platformShare ?? 0)}`}
							/>
							<StatCard
								label="Net earned"
								value={Number(overview?.netEarned ?? 0)}
								icon={CoinsIcon}
								format={formatMoney}
								hint={
									refunded > 0
										? `${formatMoney(overview?.totalEarned ?? 0)} earned less ${formatMoney(refunded)} refunded`
										: "All time, after your course split"
								}
							/>
							<StatCard
								label="Received"
								value={Number(overview?.totalSettled ?? 0)}
								icon={HandCoinsIcon}
								format={formatMoney}
								hint="Already released to you"
							/>
							<StatCard
								label="Balance"
								value={balanceDue}
								icon={WalletIcon}
								format={formatMoney}
								hint={
									balanceDue < 0
										? "Carried forward against your next payout"
										: "Awaiting release by admin"
								}
							/>
						</>
					)}
				</div>

				{balanceDue < 0 && (
					<Alert variant="warning">
						<AlertTitle>Your balance is carrying a shortfall</AlertTitle>
						<AlertDescription>
							A refund was approved on a sale that had already been paid out to
							you. Nothing is owed back directly, the amount is deducted from
							your next payout automatically.
						</AlertDescription>
					</Alert>
				)}

				<section className="flex flex-col gap-3">
					<div>
						<h2 className="font-medium text-sm">Next payout</h2>
						<p className="text-muted-foreground text-xs">
							What you'll receive when an admin next releases payment.
						</p>
					</div>
					<PayoutBreakdown
						preview={preview}
						isLoading={isPreviewLoading}
						className="max-w-md"
					/>
				</section>

				<section className="flex flex-col gap-3">
					<div>
						<h2 className="font-medium text-sm">Payments received</h2>
						<p className="text-muted-foreground text-xs">
							Every settlement released to you, and what each one covered.
						</p>
					</div>
					<SettlementHistoryTable viewerRole="instructor" />
				</section>
			</div>
		</ListCard>
	);
}

export default InstructorFinanceView;
