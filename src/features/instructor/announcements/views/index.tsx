import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { AnnouncementHeader } from "@/features/common/components/headers/announcement";
import { columns } from "../components/columns";
import { getInstructorAnnouncementsOptions, useCreateInstructorAnnouncement } from "../api";

const InstructorAnnouncementsView = () => {
  const { data: announcements, isLoading } = useQuery(
    getInstructorAnnouncementsOptions()
  );

  const createAnnouncement = useCreateInstructorAnnouncement();

  if (isLoading) return <div>Loading announcements...</div>;

  return (
    <div className="space-y-4">
      <AnnouncementHeader 
        canCreate 
        onSubmit={(values) => createAnnouncement.mutate(values)}
        isPending={createAnnouncement.isPending}
      />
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



