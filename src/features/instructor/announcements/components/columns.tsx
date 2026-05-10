import { DataTableActions } from "#/components/common/table/data-table-actions";
import { announcementColumns } from "#/features/common/components/table/columns/announcement";
import type { IAnnouncement } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useDeleteInstructorAnnouncement,
  useUpdateInstructorAnnouncement,
} from "../api";
import { AnnouncementForm } from "#/features/common/components/form/announcement";

const ActionCell = ({ announcement }: { announcement: IAnnouncement }) => {
  const updateAnnouncement = useUpdateInstructorAnnouncement();
  const deleteAnnouncement = useDeleteInstructorAnnouncement();

  return (
    <DataTableActions
      item={announcement}
      mutationUpdate={updateAnnouncement}
      mutationDelete={deleteAnnouncement}
      EditForm={(props) => <AnnouncementForm {...props} />}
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
