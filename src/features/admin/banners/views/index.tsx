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
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { BannerForm } from "../components/form";
import { BannerItem } from "../components/item";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function BannersView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("banners", "create");

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getBannersOptions());

	const banners = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="Banners"
			description="Promotional banners shown on the home page."
			action={
				canCreate ? (
					<Button onClick={() => setIsCreateOpen(true)}>
						<PlusIcon />
						Create
					</Button>
				) : undefined
			}
			isLoading={isLoading}
			loading={
				<LoadingState art={<BannerEmptyArt />} text="Loading banners…" />
			}
		>
			<div className="flex flex-col gap-4">
				{banners.length === 0 ? (
					<EmptyState
						art={<BannerEmptyArt />}
						title="No banners yet, create one to feature it on the home page."
					/>
				) : (
					<>
						<div className={GRID}>
							{banners.map((banner) => (
								<BannerItem key={banner.id} item={banner} />
							))}
						</div>
						{hasNextPage && (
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
						)}
					</>
				)}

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
			</div>
		</ListCard>
	);
}
