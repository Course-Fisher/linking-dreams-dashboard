import type { ColumnDef } from "@tanstack/react-table";
import { DataTableActions } from "@/components/common/table/data-table-actions";
import { AnnouncementForm } from "@/features/common/components/form/announcement";
import { announcementColumns } from "@/features/common/components/table/columns/announcement";
import { useUpdateInstructorAnnouncement, useDeleteInstructorAnnouncement } from "../api";
import type { IAnnouncement } from "@/components/common/types";

const ActionCell = ({ announcement }: { announcement: IAnnouncement }) => {
  const updateAnnouncement = useUpdateInstructorAnnouncement();
  const deleteAnnouncement = useDeleteInstructorAnnouncement();

  return (
    <DataTableActions
      entityName="Announcement"
      onDelete={() => deleteAnnouncement.mutate(announcement.id)}
      isDeletePending={deleteAnnouncement.isPending}
      editDialog={{
        title: "Edit Announcement",
        description: "Update the message title or content.",
        content: (
          <AnnouncementForm
            initialValues={announcement}
            onSubmit={(values) =>
              updateAnnouncement.mutate({ id: announcement.id, data: values })
            }
            isPending={updateAnnouncement.isPending}
          />
        ),
      }}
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



