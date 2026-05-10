import { useState } from "react";
import { CreateDialog } from "@/components/common/dialog/create-dialog";
import { AnnouncementForm } from "@/features/common/components/form/announcement";
import { FeatureHeader } from "@/components/common/header/feature-header";
import type { ICreateAnnouncementPayload } from "@/features/common/schemas/announcement";

interface AnnouncementHeaderProps {
  title?: string;
  description?: string;
  canCreate?: boolean;
  onSubmit?: (values: ICreateAnnouncementPayload) => void;
  isPending?: boolean;
}

export function AnnouncementHeader({
  title = "Announcements",
  description = "Communicate important updates to your students.",
  canCreate = false,
  onSubmit,
  isPending = false,
}: AnnouncementHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <FeatureHeader title={title} description={description}>
      {canCreate && (
        <CreateDialog
          title="New Announcement"
          description="Send a message to all students enrolled in your courses."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <AnnouncementForm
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



