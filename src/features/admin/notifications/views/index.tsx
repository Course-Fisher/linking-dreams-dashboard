import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { NotificationHeader } from "@/features/common/components/headers/notification";
import { columns } from "../components/columns";
import {
  getAdminNotificationsOptions,
  useCreateAdminNotification,
} from "../api";

const AdminNotificationsView = () => {
  const { data: notifications, isLoading } = useQuery(
    getAdminNotificationsOptions(),
  );

  const createNotification = useCreateAdminNotification();

  if (isLoading) return <div>Loading notifications...</div>;

  return (
    <div className="space-y-4">
      <NotificationHeader
        role="admin"
        canCreate
        onSubmit={(values) => createNotification.mutate(values)}
        isPending={createNotification.isPending}
      />
      <DataTable
        columns={columns}
        data={notifications || []}
        searchKey="title"
        searchPlaceholder="Search notifications..."
      />
    </div>
  );
};

export default AdminNotificationsView;
