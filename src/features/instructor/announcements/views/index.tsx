import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { AnnouncementForm } from "#/features/common/components/form/announcement";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getInstructorCoursesOptions } from "../../courses/api";
import {
  getInstructorAnnouncementsOptions,
  useCreateInstructorAnnouncement,
} from "../api";
import { columns } from "../components/columns";

const InstructorAnnouncementsView = () => {
  const { data: announcements, isLoading: isAnnouncementsLoading } = useQuery(
    getInstructorAnnouncementsOptions(),
  );

  const { data: courses, isLoading: isCoursesLoading } = useQuery(
    getInstructorCoursesOptions(),
  );

  const createAnnouncement = useCreateInstructorAnnouncement();
  const [isOpen, setIsOpen] = useState(false);

  const isLoading = isAnnouncementsLoading || isCoursesLoading;

  const courseOptions =
    courses?.map((course) => ({
      label: course.title,
      value: course.id,
    })) || [];

  if (isLoading) return <LoadingState />;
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
            courses={courseOptions}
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
