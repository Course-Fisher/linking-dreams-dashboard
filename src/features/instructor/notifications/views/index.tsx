import { useQuery } from "@tanstack/react-query";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { getNotificationColumns } from "#/features/admin/notifications/components/columns";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import { useDeleteNotification } from "#/features/shared/notifications/mutations";
import { resolveNotificationLink } from "#/features/shared/notifications/notification-link";
import { getNotificationsOptions } from "#/features/shared/notifications/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { NotificationFilters } from "../components/notification-filters";
import { ALL } from "../constants";

export function InstructorNotificationsView() {
	const search = useSearch({ from: "/_protected/instructor/notifications/" });
	const navigate = useNavigate({ from: "/instructor/notifications/" });
	const router = useRouter();

	const [deletingId, setDeletingId] = useState<string | null>(null);
	const canDelete = useHasPermission("notifications", "delete");

	const { data, isLoading, isFetching } = useQuery(
		getNotificationsOptions({
			page: search.page,
			type: search.type === ALL ? undefined : search.type,
			category: search.category === ALL ? undefined : search.category,
			isRead: search.read === ALL ? undefined : search.read === "read",
			sortBy: search.sortBy,
			sortOrder: search.sortOrder,
		}),
	);

	const deleteMutation = useDeleteNotification(() => {
		setDeletingId(null);
	});

	const notifications = data?.data ?? [];
	const hasFilters =
		search.category !== ALL || search.type !== ALL || search.read !== ALL;

	return (
		<>
			<ListCard
				title="Notifications"
				description="Everything sent to you."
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
						onOpenBroadcast: () => {},
						onDelete: canDelete ? setDeletingId : undefined,
						showRecipients: false,
					})}
					emptyMessage={
						hasFilters ? undefined : (
							<EmptyState
								art={<NotificationsEmptyArt />}
								title="Nothing yet, notifications about your courses will appear here."
							/>
						)
					}
					data={notifications}
					onRowClick={(notification) => {
						const link = resolveNotificationLink(notification, "instructor");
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
				/>
			</ListCard>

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
