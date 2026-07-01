import { useInfiniteQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { CouponForm } from "#/features/admin/coupons/components/form";
import { CouponRow } from "#/features/admin/coupons/components/row";
import { getCouponsOptions } from "#/features/admin/coupons/queries";

export function CouponsView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCouponsOptions());

	const coupons = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Coupons</CardTitle>
						<CardDescription>
							Discount codes students can apply at checkout
						</CardDescription>
						<CardAction>
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						</CardAction>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<LoadingState
								className="min-h-[200px]"
								glyph={featureGlyphs.coupon}
								label="Loading coupons"
							/>
						) : coupons.length === 0 ? (
							<div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
								No coupons yet.
							</div>
						) : (
							<div className="overflow-x-auto rounded-md border">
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
							</div>
						)}
					</CardContent>

					{hasNextPage && (
						<CardFooter>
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
						</CardFooter>
					)}
				</Card>
			</div>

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
