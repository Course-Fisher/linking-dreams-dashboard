import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import {
	FinanceFilters,
	type FinanceFilterValue,
} from "../components/finance-filters";
import { ReleasePaymentDialog } from "../components/release-payment-dialog";
import { getBalanceHistoryOptions } from "../queries";
import type { IBalanceHistoryLine } from "../types";

interface BalanceHistoryViewProps {
	filters: FinanceFilterValue;
	onFiltersChange: (next: FinanceFilterValue) => void;
	viewerRole?: "admin" | "instructor";
}

function particular(line: IBalanceHistoryLine) {
	if (line.kind === "release") {
		return `Released ${formatDate(line.date)}`;
	}
	if (line.kind === "course" && (line.startsAt || line.endsAt)) {
		return `${line.particular} (${formatDate(line.startsAt)} - ${formatDate(line.endsAt)})`;
	}
	return line.particular;
}

export function BalanceHistoryView({
	filters,
	onFiltersChange,
	viewerRole = "admin",
}: BalanceHistoryViewProps) {
	const isAdmin = viewerRole === "admin";
	const canRelease = useHasPermission("finance", "update");
	const needsInstructor = isAdmin && !filters.instructorId;
	const [releaseOpen, setReleaseOpen] = useState(false);

	const { data, isLoading } = useQuery(
		getBalanceHistoryOptions(viewerRole, {
			instructorId: isAdmin ? filters.instructorId : undefined,
			from: filters.from,
			to: filters.to,
		}),
	);

	const lines = data?.lines ?? [];
	const hasRange = Boolean(filters.from || filters.to);
	const balanceDue = Number(data?.balanceDue ?? 0);

	return (
		<ListCard
			title="Balance history"
			description={
				isAdmin
					? "What each course earned the instructor, every release, and what is still due."
					: "What each course earned you, every payment released, and what is still due."
			}
			meta={
				data &&
				!needsInstructor && (
					<span className="text-muted-foreground text-xs">
						{isAdmin && data.instructor.name
							? `${data.instructor.name} · `
							: ""}
						Balance due: {formatMoney(data.balanceDue)}
					</span>
				)
			}
			action={
				isAdmin &&
				canRelease &&
				filters.instructorId && (
					<Button
						size="sm"
						onClick={() => setReleaseOpen(true)}
						disabled={balanceDue <= 0}
					>
						Release
					</Button>
				)
			}
		>
			<div className="flex min-h-full flex-1 flex-col gap-4">
				<FinanceFilters
					value={filters}
					onChange={onFiltersChange}
					showInstructorPicker={isAdmin}
				/>

				{needsInstructor ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title="Choose an instructor to see their balance history."
					/>
				) : isLoading ? (
					<LoadingState art={<FinanceEmptyArt />} text="Loading balance…" />
				) : lines.length === 0 ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title={
							hasRange
								? "Nothing moved on this account in this date range."
								: "No earnings or releases yet."
						}
					/>
				) : (
					<div className="overflow-hidden rounded-lg border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="w-14">SN</TableHead>
									<TableHead>Particular</TableHead>
									<TableHead className="text-right">Earned</TableHead>
									<TableHead className="text-right">Released</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{lines.map((line, index) => {
									const amount = Number(line.amount);
									return (
										<TableRow
											key={`${line.kind}-${line.courseId ?? line.settlementId ?? index}`}
										>
											<TableCell className="text-muted-foreground tabular-nums">
												{index + 1}
											</TableCell>
											<TableCell>{particular(line)}</TableCell>
											<TableCell className="text-right tabular-nums">
												{line.kind === "release" ? "" : formatMoney(amount)}
											</TableCell>
											<TableCell className="text-right tabular-nums">
												{line.kind === "release"
													? formatMoney(Math.abs(amount))
													: ""}
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
							<TableFooter>
								<TableRow>
									<TableCell colSpan={2}>
										{hasRange ? "Total for this period" : "Total"}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{formatMoney(data?.totalEarned)}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{formatMoney(data?.totalReleased)}
									</TableCell>
								</TableRow>
								<TableRow>
									<TableCell colSpan={2} className="font-semibold">
										{hasRange ? "Balance due today" : "Total balance"}
									</TableCell>
									<TableCell
										colSpan={2}
										className="text-right font-bold tabular-nums"
									>
										{formatMoney(data?.balanceDue)}
									</TableCell>
								</TableRow>
							</TableFooter>
						</Table>
					</div>
				)}
			</div>

			{releaseOpen && filters.instructorId && (
				<ReleasePaymentDialog
					instructorId={filters.instructorId}
					instructorName={data?.instructor.name ?? "this instructor"}
					isOpen={releaseOpen}
					onOpenChange={setReleaseOpen}
				/>
			)}
		</ListCard>
	);
}
