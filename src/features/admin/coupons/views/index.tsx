import { useInfiniteQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { TableShell } from "#/components/shared/table/table-shell";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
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
import { getCouponsOptions } from "#/features/admin/coupons/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function CouponsView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("coupons", "create");

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCouponsOptions());

	const coupons = data?.pages.flatMap((page) => page.data) ?? [];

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
				isEmpty={coupons.length === 0}
				loading={
					<LoadingState art={<CouponEmptyArt />} text="Loading coupons…" />
				}
				empty={
					<EmptyState
						art={<CouponEmptyArt />}
						title="No coupons yet, create one to run a promotion."
					/>
				}
				footer={
					hasNextPage && (
						<div className="flex w-full justify-center">
							<Button
								variant="outline"
								onClick={() => fetchNextPage()}
								disabled={isFetchingNextPage}
							>
								{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
								Load More
							</Button>
						</div>
					)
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
			</ListCard>

			{isCreateOpen && (
				<CreateDialogV2
					title="New Coupon"
					description="Create a discount code"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<CouponForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</>
	);
}
