import { useQuery } from "@tanstack/react-query";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { SendIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import { useDeleteNotification } from "#/features/shared/notifications/mutations";
import { resolveNotificationLink } from "#/features/shared/notifications/notification-link";
import { getAdminNotificationsOptions } from "#/features/shared/notifications/queries";
import type { INotification } from "#/features/shared/notifications/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { BroadcastDetailDialog } from "../components/broadcast-detail-dialog";
import { getNotificationColumns } from "../components/columns";
import { NotificationFilters } from "../components/notification-filters";
import { SendNotificationDialog } from "../components/send-dialog";
import { ALL } from "../constants";

export function AdminNotificationsView() {
	const search = useSearch({ from: "/_protected/admin/notifications/" });
	const navigate = useNavigate({ from: "/admin/notifications/" });
	const router = useRouter();

	const [isSendOpen, setIsSendOpen] = useState(false);
	const [selectedBroadcast, setSelectedBroadcast] =
		useState<INotification | null>(null);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const canCreate = useHasPermission("notifications", "create");
	const canDelete = useHasPermission("notifications", "delete");

	const { data, isLoading, isFetching } = useQuery(
		getAdminNotificationsOptions({
			page: search.page,
			type: search.type || undefined,
			category: search.category === ALL ? undefined : search.category,
			studentId: search.recipientId || undefined,
			audience: search.audience === ALL ? undefined : search.audience,
			isRead: search.unreadOnly ? false : undefined,
			sortBy: search.sortBy,
			sortOrder: search.sortOrder,
		}),
	);

	const deleteMutation = useDeleteNotification(() => {
		setDeletingId(null);
	});

	const notifications = data?.data ?? [];
	const hasFilters =
		!!search.recipientId ||
		search.audience !== ALL ||
		search.category !== ALL ||
		!!search.type ||
		search.unreadOnly;

	return (
		<>
			<ListCard
				title="Notifications"
				description="Everything the platform has sent, and a way to send one directly."
				isLoading={isLoading}
				loading={
					<LoadingState
						art={<NotificationsEmptyArt />}
						text="Loading notifications…"
					/>
				}
				toolbar={<NotificationFilters />}
			>
				<ServerDataTable
					columns={getNotificationColumns({
						onOpenBroadcast: setSelectedBroadcast,
						onDelete: canDelete ? setDeletingId : undefined,
					})}
					emptyMessage={
						hasFilters ? undefined : (
							<EmptyState
								art={<NotificationsEmptyArt />}
								title="Nothing sent yet, notifications raised by the platform will appear here."
							/>
						)
					}
					data={notifications}
					onRowClick={(notification) => {
						const link = resolveNotificationLink(notification, "admin");
						if (link) router.navigate(link as never);
					}}
					page={search.page}
					hasMore={data?.hasMore ?? false}
					onPageChange={(page) => {
						navigate({
							search: (prev) => ({ ...prev, page }),
							replace: true,
						});
					}}
					isFetching={isFetching}
					sorting={[{ id: search.sortBy, desc: search.sortOrder === "desc" }]}
					onSortingChange={(updater) => {
						const next =
							typeof updater === "function"
								? updater([
										{ id: search.sortBy, desc: search.sortOrder === "desc" },
									])
								: updater;
						const sort = next[0];
						navigate({
							search: (prev) => ({
								...prev,
								sortBy: (sort?.id ?? "createdAt") as typeof search.sortBy,
								sortOrder: sort?.desc === false ? "asc" : "desc",
								page: 1,
							}),
							replace: true,
						});
					}}
					actions={
						canCreate && (
							<Button onClick={() => setIsSendOpen(true)}>
								<SendIcon /> Send
							</Button>
						)
					}
				/>
			</ListCard>

			{isSendOpen && (
				<SendNotificationDialog
					isOpen={isSendOpen}
					onOpenChange={setIsSendOpen}
				/>
			)}

			{selectedBroadcast && (
				<BroadcastDetailDialog
					key={selectedBroadcast.broadcastId}
					notification={selectedBroadcast}
					isOpen={!!selectedBroadcast}
					onOpenChange={(open) => {
						if (!open) setSelectedBroadcast(null);
					}}
				/>
			)}

			<DeleteDialog
				title="Delete this notification?"
				description="This removes it from the recipient's notification bell. This action cannot be undone."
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
