import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { NotificationHeader } from "@/features/common/components/headers/notification";
import { columns } from "../components/columns";
import {
  getInstructorNotificationsOptions,
  useCreateInstructorNotification,
} from "../api";

const InstructorNotificationsView = () => {
  const { data: notifications, isLoading } = useQuery(
    getInstructorNotificationsOptions(),
  );

  const createNotification = useCreateInstructorNotification();

  if (isLoading) return <div>Loading notifications...</div>;

  return (
    <div className="space-y-4">
      <NotificationHeader
        role="instructor"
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

export default InstructorNotificationsView;
