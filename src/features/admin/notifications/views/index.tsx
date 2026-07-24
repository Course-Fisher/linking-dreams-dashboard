import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { SendIcon } from "lucide-react";
import { useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import { useDeleteNotification } from "#/features/shared/notifications/mutations";
import {
	getNotificationFiltersOptions,
	getNotificationsOptions,
} from "#/features/shared/notifications/queries";
import { getUsersOptions } from "#/features/shared/organization/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { getNotificationColumns } from "../components/columns";
import { SendNotificationDialog } from "../components/send-dialog";

const ALL = "all";

const READ_ITEMS = [
	{ value: ALL, label: "Read & unread" },
	{ value: "unread", label: "Unread only" },
	{ value: "read", label: "Read only" },
];

export function AdminNotificationsView() {
	const [category, setCategory] = useState(ALL);
	const [type, setType] = useState(ALL);
	const [read, setRead] = useState(ALL);
	const [recipientId, setRecipientId] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [isSendOpen, setIsSendOpen] = useState(false);
	const canCreate = useHasPermission("notifications", "create");
	const canDelete = useHasPermission("notifications", "delete");

	const { data: filterOptions } = useQuery(getNotificationFiltersOptions());
	const { data: users = [] } = useQuery(getUsersOptions());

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
	const recipientItems = users.map((user) => ({
		value: user.id,
		label: user.email ? `${user.name} · ${user.email}` : user.name,
	}));

	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getNotificationsOptions({
			page,
			type: type === ALL ? undefined : type,
			category: category === ALL ? undefined : category,
			studentId: recipientId || undefined,
			isRead: read === ALL ? undefined : read === "read",
			sortBy: sort?.id as "createdAt" | "type" | "isRead" | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);

	const deleteMutation = useDeleteNotification();

	const notifications = data?.data ?? [];
	const columns = getNotificationColumns(
		canDelete ? (id) => deleteMutation.mutate(id) : undefined,
	);

	return (
		<>
			<ListCard
				title="Notifications"
				description="Everything the platform has sent, and a way to send one directly."
				action={
					<div className="flex flex-wrap items-center gap-2">
						<Combobox
							items={recipientItems}
							value={recipientId}
							onSelect={(value) => {
								setRecipientId(value);
								setPage(1);
							}}
							placeholder="Recipient"
							className="w-44"
						/>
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
						{canCreate && (
							<Button onClick={() => setIsSendOpen(true)}>
								<SendIcon /> Send
							</Button>
						)}
					</div>
				}
				isLoading={isLoading}
				isEmpty={notifications.length === 0}
				loading={
					<LoadingState
						art={<NotificationsEmptyArt />}
						text="Loading notifications…"
					/>
				}
				empty={
					<EmptyState
						art={<NotificationsEmptyArt />}
						title="Nothing sent yet, notifications raised by the platform will appear here."
					/>
				}
			>
				<ServerDataTable
					columns={columns}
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
				/>
			</ListCard>

			{isSendOpen && (
				<SendNotificationDialog
					isOpen={isSendOpen}
					onOpenChange={setIsSendOpen}
				/>
			)}
		</>
	);
}
