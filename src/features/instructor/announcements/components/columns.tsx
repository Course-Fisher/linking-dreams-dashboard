import { DataTableActions } from "#/components/common/table/data-table-actions";
import { announcementColumns } from "#/features/common/components/table/columns/announcement";
import type { IAnnouncement } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useDeleteInstructorAnnouncement,
  useUpdateInstructorAnnouncement,
} from "../api";
import { AnnouncementForm } from "#/features/common/components/form/announcement";

import { useQuery } from "@tanstack/react-query";
import { getInstructorCoursesOptions } from "../../courses/api";

const ActionCell = ({ announcement }: { announcement: IAnnouncement }) => {
  const updateAnnouncement = useUpdateInstructorAnnouncement();
  const deleteAnnouncement = useDeleteInstructorAnnouncement();
  const { data: courses } = useQuery(getInstructorCoursesOptions());

  const courseOptions =
    courses?.map((course) => ({
      label: course.title,
      value: course.id,
    })) || [];

  return (
    <DataTableActions
      item={announcement}
      mutationUpdate={updateAnnouncement}
      mutationDelete={{
        ...deleteAnnouncement,
        mutate: (id: string) =>
          deleteAnnouncement.mutate({
            id,
            courseId: Number(announcement.courseId),
          }),
      }}
      EditForm={(props) => (
        <AnnouncementForm {...props} courses={courseOptions} />
      )}
    />
  );
};

export const columns: ColumnDef<IAnnouncement>[] = [
  ...announcementColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell announcement={row.original} />,
  },
];
