import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { getAdvertisementColumns } from "#/features/shared/advertisements/components/columns";
import { AdvertisementDetailDialog } from "#/features/shared/advertisements/components/detail-dialog";
import { AdvertisementForm } from "#/features/shared/advertisements/components/form";
import { advertisementsKeys } from "#/features/shared/advertisements/constants";
import {
	useDeleteAdvertisement,
	useUpdateAdvertisement,
} from "#/features/shared/advertisements/mutations";
import { getAdvertisementsOptions } from "#/features/shared/advertisements/queries";
import {
	AD_PLACEMENTS,
	AD_SCREENS,
	AD_TYPES,
} from "#/features/shared/advertisements/schema";
import type { IAdvertisement } from "#/features/shared/advertisements/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const ALL = "all";

const TYPE_ITEMS = [
	{ value: ALL, label: "All types" },
	...AD_TYPES.map((t) => ({ value: t, label: t })),
];
const PLACEMENT_ITEMS = [
	{ value: ALL, label: "All placements" },
	...AD_PLACEMENTS.map((p) => ({ value: p, label: p })),
];
const SCREEN_ITEMS = [
	{ value: ALL, label: "All screens" },
	...AD_SCREENS.map((s) => ({ value: s, label: s })),
];
const STATUS_ITEMS = [
	{ value: ALL, label: "All statuses" },
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
];

export function AdvertisementsView() {
	const queryClient = useQueryClient();
	const [search, setSearch] = useState("");
	const [type, setType] = useState(ALL);
	const [placement, setPlacement] = useState(ALL);
	const [screen, setScreen] = useState(ALL);
	const [status, setStatus] = useState(ALL);
	const [page, setPage] = useState(1);
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [viewing, setViewing] = useState<IAdvertisement | null>(null);
	const [editing, setEditing] = useState<IAdvertisement | null>(null);
	const [deleting, setDeleting] = useState<IAdvertisement | null>(null);

	const canCreate = useHasPermission("advertisements", "create");
	const canUpdate = useHasPermission("advertisements", "update");
	const canDelete = useHasPermission("advertisements", "delete");

	const resetTo = <T,>(setter: (value: T) => void) => {
		return (value: T) => {
			setter(value);
			setPage(1);
		};
	};

	const { data, isLoading, isFetching } = useQuery(
		getAdvertisementsOptions({
			search: search || undefined,
			type: type === ALL ? undefined : type,
			placement: placement === ALL ? undefined : placement,
			screen: screen === ALL ? undefined : screen,
			isPublished: status === ALL ? undefined : status === "published",
			page,
		}),
	);
	const advertisements = data?.data ?? [];
	const isFiltered =
		!!search ||
		type !== ALL ||
		placement !== ALL ||
		screen !== ALL ||
		status !== ALL;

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
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					toolbar={
						<>
							<SearchInput
								placeholder="Search advertisements..."
								onSearch={resetTo(setSearch)}
								className="w-full sm:w-56"
							/>
							<SelectFilter
								value={type}
								onValueChange={resetTo(setType)}
								className="w-full sm:w-36"
								items={TYPE_ITEMS}
							/>
							<SelectFilter
								value={placement}
								onValueChange={resetTo(setPlacement)}
								className="w-full sm:w-40"
								items={PLACEMENT_ITEMS}
							/>
							<SelectFilter
								value={screen}
								onValueChange={resetTo(setScreen)}
								className="w-full sm:w-40"
								items={SCREEN_ITEMS}
							/>
							<SelectFilter
								value={status}
								onValueChange={resetTo(setStatus)}
								className="w-full sm:w-40"
								items={STATUS_ITEMS}
							/>
						</>
					}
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
