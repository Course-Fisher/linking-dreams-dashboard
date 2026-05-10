import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import { useState } from "react";
import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { AnnouncementForm } from "#/features/common/components/form/announcement";
import { columns } from "../components/columns";
import {
  getInstructorAnnouncementsOptions,
  useCreateInstructorAnnouncement,
} from "../api";

const InstructorAnnouncementsView = () => {
  const { data: announcements, isLoading } = useQuery(
    getInstructorAnnouncementsOptions(),
  );

  const createAnnouncement = useCreateInstructorAnnouncement();
  const [isOpen, setIsOpen] = useState(false);

  if (isLoading) return <div>Loading announcements...</div>;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Announcements"
        description="Communicate important updates to your students."
      >
        <CreateDialog
          title="New Announcement"
          description="Send a message to all students enrolled in your courses."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <AnnouncementForm
            onSubmit={(values) => {
              createAnnouncement.mutate(values, {
                onSuccess: () => setIsOpen(false),
              });
            }}
            isPending={createAnnouncement.isPending}
          />
        </CreateDialog>
      </FeatureHeader>
      <DataTable
        columns={columns}
        data={announcements || []}
        searchKey="title"
        searchPlaceholder="Search announcements..."
      />
    </div>
  );
};

export default InstructorAnnouncementsView;
