import { useState } from "react";
import { CreateDialog } from "@/components/common/dialog/create-dialog";
import { NotificationForm } from "@/features/common/components/form/notification";
import { FeatureHeader } from "@/components/common/header/feature-header";
import type { ICreateNotificationPayload } from "@/features/common/schemas/notification";

interface NotificationHeaderProps {
  title?: string;
  description?: string;
  canCreate?: boolean;
  onSubmit?: (values: ICreateNotificationPayload) => void;
  isPending?: boolean;
  role: "admin" | "instructor";
}

export function NotificationHeader({
  title = "Notifications",
  description = "View and send alerts to students.",
  canCreate = false,
  onSubmit,
  isPending = false,
  role,
}: NotificationHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <FeatureHeader title={title} description={description}>
      {canCreate && (
        <CreateDialog
          title="Send Notification"
          description="Create a new alert message for students or courses."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <NotificationForm
            role={role}
            onSubmit={(values) => {
              if (onSubmit) {
                onSubmit(values);
                setIsOpen(false);
              }
            }}
            isPending={isPending}
          />
        </CreateDialog>
      )}
    </FeatureHeader>
  );
}

