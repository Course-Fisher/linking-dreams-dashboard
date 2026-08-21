import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import {
	AdvertisementFilters,
	isAdvertisementsFiltered,
} from "#/features/shared/advertisements/components/advertisement-filters";
import { getAdvertisementColumns } from "#/features/shared/advertisements/components/columns";
import { AdvertisementDetailDialog } from "#/features/shared/advertisements/components/detail-dialog";
import { AdvertisementForm } from "#/features/shared/advertisements/components/form";
import {
	ALL,
	advertisementsKeys,
} from "#/features/shared/advertisements/constants";
import {
	useDeleteAdvertisement,
	useUpdateAdvertisement,
} from "#/features/shared/advertisements/mutations";
import { getAdvertisementsOptions } from "#/features/shared/advertisements/queries";
import type { IAdvertisement } from "#/features/shared/advertisements/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function AdvertisementsView() {
	const queryClient = useQueryClient();
	const search = useSearch({ from: "/_protected/admin/advertisements/" });
	const navigate = useNavigate({ from: "/admin/advertisements/" });
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [viewing, setViewing] = useState<IAdvertisement | null>(null);
	const [editing, setEditing] = useState<IAdvertisement | null>(null);
	const [deleting, setDeleting] = useState<IAdvertisement | null>(null);

	const canCreate = useHasPermission("advertisements", "create");
	const canUpdate = useHasPermission("advertisements", "update");
	const canDelete = useHasPermission("advertisements", "delete");

	const { data, isLoading, isFetching } = useQuery(
		getAdvertisementsOptions({
			search: search.search || undefined,
			type: search.type === ALL ? undefined : search.type,
			placement: search.placement === ALL ? undefined : search.placement,
			screen: search.screen === ALL ? undefined : search.screen,
			isPublished:
				search.status === ALL ? undefined : search.status === "published",
			page: search.page,
		}),
	);
	const advertisements = data?.data ?? [];
	const isFiltered = isAdvertisementsFiltered(search);

	const deleteMutation = useMutation({
		...useDeleteAdvertisement(() => {
			queryClient.invalidateQueries({ queryKey: advertisementsKeys.all });
			setDeleting(null);
		}),
	});

	const updateConfig = useUpdateAdvertisement(() => {
		queryClient.invalidateQueries({ queryKey: advertisementsKeys.all });
	});
	const toggleMutation = useMutation(updateConfig);

	const columns = getAdvertisementColumns({
		onOpenDetails: setViewing,
		onEdit: canUpdate ? setEditing : undefined,
		onDelete: canDelete ? setDeleting : undefined,
		onTogglePublish: canUpdate
			? (advertisement) =>
					toggleMutation.mutate({
						id: advertisement.id,
						payload: { isPublished: !advertisement.isPublished },
					})
			: undefined,
		isTogglePendingId: toggleMutation.isPending
			? toggleMutation.variables?.id
			: undefined,
	});

	return (
		<>
			<ListCard
				title="Advertisements"
				description="Manage advertisements shown across the site, pick a type, placement, and (optionally) a course to attach it to."
				isLoading={isLoading}
				isEmpty={!isFiltered && advertisements.length === 0}
				loading={
					<LoadingState
						art={<GenericEmptyArt />}
						text="Loading advertisements…"
					/>
				}
				empty={
					<EmptyState
						art={<GenericEmptyArt />}
						title="No advertisements yet, create one to feature it on a screen."
					/>
				}
			>
				<ServerDataTable
					columns={columns}
					data={advertisements}
					page={search.page}
					hasMore={data?.hasMore ?? false}
					onPageChange={(page) => {
						navigate({
							search: (prev) => ({ ...prev, page }),
							replace: true,
						});
					}}
					isFetching={isFetching}
					toolbar={<AdvertisementFilters />}
					actions={
						canCreate && (
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						)
					}
				/>
			</ListCard>

			<FormDialog
				title="New Advertisement"
				description="Create an advertisement"
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
			>
				<AdvertisementForm
					onSuccess={() => setIsCreateOpen(false)}
					onCancel={() => setIsCreateOpen(false)}
				/>
			</FormDialog>

			<FormDialog
				title="Edit Advertisement"
				description="Update this advertisement"
				open={!!editing}
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
			>
				{editing && (
					<AdvertisementForm
						initialValues={editing}
						onSuccess={() => setEditing(null)}
						onCancel={() => setEditing(null)}
					/>
				)}
			</FormDialog>

			{viewing && (
				<AdvertisementDetailDialog
					key={viewing.id}
					advertisement={viewing}
					isOpen={!!viewing}
					onOpenChange={(open) => {
						if (!open) setViewing(null);
					}}
				/>
			)}

			{deleting && (
				<DeleteDialog
					isOpen={!!deleting}
					onOpenChange={(open) => {
						if (!open) setDeleting(null);
					}}
					isPending={deleteMutation.isPending}
					title="Delete this advertisement?"
					description={`"${deleting.title}" will be removed. This cannot be undone.`}
					onConfirm={() => deleteMutation.mutate(deleting.id)}
				/>
			)}
		</>
	);
}
