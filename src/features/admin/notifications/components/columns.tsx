import type { ColumnDef } from "@tanstack/react-table";
import { DataTableActions } from "@/components/common/table/data-table-actions";
import { NotificationForm } from "@/features/common/components/form/notification";
import { notificationColumns } from "@/features/common/components/table/columns/notification";
import { useUpdateAdminNotification, useDeleteAdminNotification } from "../api";
import type { INotification } from "@/features/common/types";

const ActionCell = ({ notification }: { notification: INotification }) => {
  const updateNotification = useUpdateAdminNotification();
  const deleteNotification = useDeleteAdminNotification();

  return (
    <DataTableActions
      entityName="Notification"
      onDelete={() => deleteNotification.mutate(notification.id)}
      isDeletePending={deleteNotification.isPending}
      editDialog={{
        title: "Edit Global Notification",
        description: "Adjust the alert content or target.",
        content: (
          <NotificationForm
            role="admin"
            initialValues={notification}
            onSubmit={(values) =>
              updateNotification.mutate({ id: notification.id, data: values })
            }
            isPending={updateNotification.isPending}
          />
        ),
      }}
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

