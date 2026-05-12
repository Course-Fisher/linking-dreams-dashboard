import { DataTableActions } from "#/components/common/table/data-table-actions";
import { notificationColumns } from "#/features/common/components/table/columns/notification";
import type { INotification } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { useUpdateAdminNotification, useDeleteAdminNotification } from "../api";
import { NotificationForm } from "#/features/common/components/form/notification";

const ActionCell = ({ notification }: { notification: INotification }) => {
  const updateNotification = useUpdateAdminNotification();
  const deleteNotification = useDeleteAdminNotification();

  return (
    <DataTableActions
      item={notification}
      mutationUpdate={updateNotification}
      mutationDelete={deleteNotification}
      EditForm={(props) => <NotificationForm role="admin" {...props} />}
    />
  );
};

export const columns: ColumnDef<INotification>[] = [
  ...notificationColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell notification={row.original} />,
  },
];
