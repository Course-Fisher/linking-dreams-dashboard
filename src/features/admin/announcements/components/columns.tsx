import { DataTableActions } from "#/components/common/table/data-table-actions";
import { announcementColumns } from "#/features/common/components/table/columns/announcement";
import type { IAnnouncement } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { useUpdateAdminAnnouncement, useDeleteAdminAnnouncement } from "../api";
import { AnnouncementForm } from "#/features/common/components/form/announcement";

import { useQuery } from "@tanstack/react-query";
import { getAdminCoursesOptions } from "../../courses/api";

const ActionCell = ({ announcement }: { announcement: IAnnouncement }) => {
  const updateAnnouncement = useUpdateAdminAnnouncement();
  const deleteAnnouncement = useDeleteAdminAnnouncement();
  const { data: courses } = useQuery(getAdminCoursesOptions());

  const courseOptions =
    courses?.map((course) => ({
      label: course.title,
      value: course.id,
    })) || [];

  return (
    <DataTableActions
      item={announcement}
      mutationUpdate={updateAnnouncement}
      mutationDelete={deleteAnnouncement}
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
