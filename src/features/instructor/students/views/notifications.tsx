import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getInstructorNotificationsOptions } from "../api";
import { notificationColumns } from "../components/columns/notification";

const InstructorNotificationsView = () => {
  const { data: notifications, isLoading } = useQuery(
    getInstructorNotificationsOptions(),
  );

  if (isLoading) return <LoadingState />;
  return (
    <div className="space-y-4">
      <FeatureHeader
        title="My Notifications"
        description="View and manage your account notifications."
      />
      <DataTable
        columns={notificationColumns}
        data={notifications || []}
        searchKey="message"
        searchPlaceholder="Search notifications..."
      />
    </div>
  );
};

export default InstructorNotificationsView;
