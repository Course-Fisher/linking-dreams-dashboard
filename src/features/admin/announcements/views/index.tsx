import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { AnnouncementHeader } from "@/features/common/components/headers/announcement";
import { columns } from "../components/columns";
import { getAdminAnnouncementsOptions, useCreateAdminAnnouncement } from "../api";

const AdminAnnouncementsView = () => {
  const { data: announcements, isLoading } = useQuery(
    getAdminAnnouncementsOptions()
  );

  const createAnnouncement = useCreateAdminAnnouncement();

  if (isLoading) return <div>Loading announcements...</div>;

  return (
    <div className="space-y-4">
      <AnnouncementHeader 
        title="Global Announcements" 
        description="Broadcast important updates to the entire platform or specific courses."
        canCreate={true} 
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

export default AdminAnnouncementsView;



