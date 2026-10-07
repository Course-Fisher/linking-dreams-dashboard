import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { TableShell } from "#/components/shared/table/table-shell";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { CouponEmptyArt } from "#/features/admin/coupons/components/coupon-illustrations";
import { CouponForm } from "#/features/admin/coupons/components/form";
import { CouponRow } from "#/features/admin/coupons/components/row";
import { getCouponsPageOptions } from "#/features/admin/coupons/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function CouponsView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [range, setRange] = useState<{ from?: string; to?: string }>({});
	const hasRange = Boolean(range.from || range.to);
	const canCreate = useHasPermission("coupons", "create");

	const { data, isLoading, isFetching } = useQuery(
		getCouponsPageOptions({ page, ...range }),
	);

	const coupons = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Coupons"
				description="Discount codes students can apply at checkout"
				action={
					canCreate && (
						<Button onClick={() => setIsCreateOpen(true)}>
							<PlusIcon /> Create
						</Button>
					)
				}
				isLoading={isLoading}
				toolbar={
					<DateRangePicker
						from={range.from}
						to={range.to}
						onChange={(next) => {
							setRange(next);
							setPage(1);
						}}
					/>
				}
				isEmpty={coupons.length === 0 && page === 1}
				loading={
					<LoadingState art={<CouponEmptyArt />} text="Loading coupons…" />
				}
				empty={
					<EmptyState
						art={<CouponEmptyArt />}
						title={
							hasRange
								? "No coupons were created in this date range."
								: "No coupons yet, create one to run a promotion."
						}
					/>
				}
			>
				<TableShell>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Code</TableHead>
								<TableHead>Value</TableHead>
								<TableHead>Limits</TableHead>
								<TableHead>Applies to</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{coupons.map((coupon) => (
								<CouponRow key={coupon.id} item={coupon} />
							))}
						</TableBody>
					</Table>
				</TableShell>
				<div className="flex items-center justify-end gap-2 pt-4">
					<span className="mr-auto text-sm text-muted-foreground">
						Page {page}
					</span>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage((p) => p - 1)}
						disabled={page <= 1 || isFetching}
					>
						Previous
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage((p) => p + 1)}
						disabled={!data?.hasMore || isFetching}
					>
						Next
					</Button>
				</div>
			</ListCard>

			{isCreateOpen && (
				<FormDialog
					title="New coupon"
					description="Create a discount code students can apply at checkout"
					open={isCreateOpen}
					onOpenChange={setIsCreateOpen}
					modal={false}
				>
					<CouponForm
						onSuccess={() => setIsCreateOpen(false)}
						onCancel={() => setIsCreateOpen(false)}
					/>
				</FormDialog>
			)}
		</>
	);
}
