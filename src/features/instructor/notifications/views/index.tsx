import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { notificationColumns } from "#/features/admin/notifications/components/columns";
import { NotificationDetailDialog } from "#/features/admin/notifications/components/detail-dialog";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import { useDeleteNotification } from "#/features/shared/notifications/mutations";
import {
	getNotificationFiltersOptions,
	getNotificationsOptions,
} from "#/features/shared/notifications/queries";
import type { INotification } from "#/features/shared/notifications/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const ALL = "all";

const READ_ITEMS = [
	{ value: ALL, label: "Read & unread" },
	{ value: "unread", label: "Unread only" },
	{ value: "read", label: "Read only" },
];

export function InstructorNotificationsView() {
	const [category, setCategory] = useState(ALL);
	const [type, setType] = useState(ALL);
	const [read, setRead] = useState(ALL);
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [selected, setSelected] = useState<INotification | null>(null);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const canDelete = useHasPermission("notifications", "delete");

	const { data: filterOptions } = useQuery(getNotificationFiltersOptions());

	const categoryItems = [
		{ value: ALL, label: "All categories" },
		...(filterOptions?.categories ?? []),
	];
	const typeLabels = new Map(
		(filterOptions?.types ?? []).map((t) => [t.value, t.label]),
	);
	const typesInScope =
		category === ALL
			? (filterOptions?.types.map((t) => t.value) ?? [])
			: (filterOptions?.categories.find((c) => c.value === category)?.types ??
				[]);
	const typeItems = [
		{ value: ALL, label: "All types" },
		...typesInScope.map((value) => ({
			value,
			label: typeLabels.get(value) ?? value,
		})),
	];

	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getNotificationsOptions({
			page,
			type: type === ALL ? undefined : type,
			category: category === ALL ? undefined : category,
			isRead: read === ALL ? undefined : read === "read",
			sortBy: sort?.id as "createdAt" | "type" | "isRead" | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);

	const deleteMutation = useDeleteNotification(() => {
		setDeletingId(null);
		setSelected(null);
	});

	const notifications = data?.data ?? [];
	const hasFilters = category !== ALL || type !== ALL || read !== ALL;

	return (
		<>
			<ListCard
				title="Notifications"
				description="Everything sent to you."
				isLoading={isLoading}
				isEmpty={!hasFilters && notifications.length === 0}
				loading={
					<LoadingState
						art={<NotificationsEmptyArt />}
						text="Loading notifications…"
					/>
				}
				empty={
					<EmptyState
						art={<NotificationsEmptyArt />}
						title="Nothing yet, notifications about your courses will appear here."
					/>
				}
			>
				<ServerDataTable
					columns={notificationColumns}
					data={notifications}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						setPage(1);
					}}
					onRowClick={setSelected}
					toolbar={
						<>
							<SelectFilter
								value={category}
								onValueChange={(value) => {
									setCategory(value);
									setType(ALL);
									setPage(1);
								}}
								placeholder="Category"
								items={categoryItems}
							/>
							<SelectFilter
								value={type}
								onValueChange={(value) => {
									setType(value);
									setPage(1);
								}}
								placeholder="Type"
								items={typeItems}
							/>
							<SelectFilter
								value={read}
								onValueChange={(value) => {
									setRead(value);
									setPage(1);
								}}
								placeholder="Status"
								items={READ_ITEMS}
							/>
						</>
					}
				/>
			</ListCard>

			{selected && (
				<NotificationDetailDialog
					key={selected.id}
					notification={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
					onDelete={canDelete ? setDeletingId : undefined}
				/>
			)}

			<DeleteDialog
				title="Delete this notification?"
				description="This removes it from your notification bell. This action cannot be undone."
				isOpen={!!deletingId}
				onOpenChange={(open) => {
					if (!open) setDeletingId(null);
				}}
				isPending={deleteMutation.isPending}
				onConfirm={() => {
					if (deletingId) deleteMutation.mutate(deletingId);
				}}
			/>
		</>
	);
}
