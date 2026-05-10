import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { NotificationForm } from "#/features/common/components/form/notification";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  getInstructorNotificationsOptions,
  useCreateInstructorNotification,
} from "../api";
import { columns } from "../components/columns";

const InstructorNotificationsView = () => {
  const { data: notifications, isLoading } = useQuery(
    getInstructorNotificationsOptions(),
  );

  const createNotification = useCreateInstructorNotification();
  const [isOpen, setIsOpen] = useState(false);

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Notifications"
        description="View and send alerts to students."
      >
        <CreateDialog
          title="Send Notification"
          description="Create a new alert message for students or courses."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <NotificationForm
            role="instructor"
            onSubmit={(values) => {
              createNotification.mutate(values, {
                onSuccess: () => setIsOpen(false),
              });
            }}
            isPending={createNotification.isPending}
          />
        </CreateDialog>
      </FeatureHeader>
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
