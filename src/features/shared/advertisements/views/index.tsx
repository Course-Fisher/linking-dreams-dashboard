import { useInfiniteQuery } from "@tanstack/react-query";
import { MegaphoneIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { AdvertisementForm } from "#/features/shared/advertisements/components/form";
import { AdvertisementItem } from "#/features/shared/advertisements/components/item";
import { getAdvertisementsOptions } from "#/features/shared/advertisements/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function AdvertisementsView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("advertisements", "create");

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getAdvertisementsOptions());

	const advertisements = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-2">
				<p className="text-sm text-muted-foreground">
					Manage advertisements shown across the site, pick a type, placement,
					and (optionally) a course to attach it to.
				</p>
				{canCreate && (
					<Button onClick={() => setIsCreateOpen(true)}>
						<PlusIcon /> Create
					</Button>
				)}
			</div>

			{isLoading ? (
				<LoadingState text="Loading advertisements…" />
			) : advertisements.length === 0 ? (
				<EmptyState
					icon={<MegaphoneIcon />}
					title="No advertisements yet, create one to feature it on a screen."
				/>
			) : (
				<>
					<div className={GRID}>
						{advertisements.map((advertisement) => (
							<AdvertisementItem key={advertisement.id} item={advertisement} />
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
					title="New Advertisement"
					description="Create an advertisement"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<AdvertisementForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</div>
	);
}
