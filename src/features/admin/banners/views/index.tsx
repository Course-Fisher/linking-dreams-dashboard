import { useInfiniteQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { BannerEmptyArt } from "#/features/admin/banners/components/banner-illustrations";
import { getBannersOptions } from "#/features/admin/banners/queries";
import { BannerForm } from "../components/form";
import { BannerItem } from "../components/item";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function BannersList() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getBannersOptions());

	const banners = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<ListCard
				title="Banners"
				description="Manage home page promotional banners"
				action={
					<Button onClick={() => setIsCreateOpen(true)}>
						<PlusIcon /> Create
					</Button>
				}
				isLoading={isLoading}
				isEmpty={banners.length === 0}
				loading={
					<LoadingState art={<BannerEmptyArt />} text="Loading banners…" />
				}
				empty={
					<EmptyState
						art={<BannerEmptyArt />}
						title="No banners yet"
						description="Create your first promotional banner to feature it on the home page."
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
				<div className={GRID}>
					{banners.map((banner) => (
						<BannerItem key={banner.id} item={banner} />
					))}
				</div>
			</ListCard>

			{isCreateOpen && (
				<CreateDialogV2
					title="New Banner"
					description="Manage banners"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<BannerForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</>
	);
}
