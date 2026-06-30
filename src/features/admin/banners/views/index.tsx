import { useInfiniteQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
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
import { Skeleton } from "#/components/ui/skeleton";
import { Spinner } from "#/components/ui/spinner";
import { BannerEmptyArt } from "#/features/admin/banners/components/banner-illustrations";
import { getBannersOptions } from "#/features/admin/banners/queries";
import { BannerForm } from "../components/form";
import { BannerItem } from "../components/item";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

const SKELETON_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6"];

function BannerGridSkeleton() {
	return (
		<div className={GRID}>
			{SKELETON_KEYS.map((k) => (
				<div key={k} className="overflow-hidden rounded-xl border">
					<Skeleton className="aspect-[16/6] w-full rounded-none" />
					<div className="px-3 py-2.5">
						<Skeleton className="h-4 w-2/3" />
					</div>
				</div>
			))}
		</div>
	);
}

export function BannersList() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getBannersOptions());

	const banners = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Banners</CardTitle>
						<CardDescription>
							Manage home page promotional banners
						</CardDescription>
						<CardAction>
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						</CardAction>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<BannerGridSkeleton />
						) : banners.length === 0 ? (
							<EmptyState
								className="py-12"
								art={<BannerEmptyArt />}
								title="No banners yet"
								description="Create your first promotional banner to feature it on the home page."
								action={
									<Button onClick={() => setIsCreateOpen(true)}>
										<PlusIcon /> Create Banner
									</Button>
								}
							/>
						) : (
							<div className={GRID}>
								{banners.map((banner) => (
									<BannerItem key={banner.id} item={banner} />
								))}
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
