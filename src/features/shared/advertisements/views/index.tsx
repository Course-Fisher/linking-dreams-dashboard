import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { Button } from "#/components/ui/button";
import { ItemGroup } from "#/components/ui/item";
import { AdvertisementForm } from "#/features/shared/advertisements/components/form";
import { AdvertisementItem } from "#/features/shared/advertisements/components/item";
import { getAdvertisementsOptions } from "#/features/shared/advertisements/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function AdvertisementsView() {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("advertisements", "create");

	const { data, isLoading, isFetching } = useQuery(
		getAdvertisementsOptions({ search: search || undefined, page }),
	);

	const advertisements = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Advertisements"
				description="Manage advertisements shown across the site, pick a type, placement, and (optionally) a course to attach it to."
				action={
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
						<SearchInput
							placeholder="Search advertisements..."
							onSearch={(value) => {
								setSearch(value);
								setPage(1);
							}}
							className="w-full sm:w-64"
						/>
						{canCreate && (
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						)}
					</div>
				}
				isLoading={isLoading}
				isEmpty={!search && advertisements.length === 0}
				loading={
					<LoadingState art={<GenericEmptyArt />} text="Loading advertisements…" />
				}
				empty={
					<EmptyState
						art={<GenericEmptyArt />}
						title="No advertisements yet, create one to feature it on a screen."
					/>
				}
			>
				<ItemGroup>
					{advertisements.map((advertisement) => (
						<AdvertisementItem key={advertisement.id} item={advertisement} />
					))}
				</ItemGroup>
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
				<CreateDialogV2
					title="New Advertisement"
					description="Create an advertisement"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<AdvertisementForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</>
	);
}
