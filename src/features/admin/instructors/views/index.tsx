import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import InstructorApprovedRequestsTab from "../components/tabs/approved";
import InstructorRejectedRequestsTab from "../components/tabs/rejected";
import InstructorPendingRequestsTab from "../components/tabs/requests";

const AdminInstructorsView = () => {
  return (
    <Tabs defaultValue="approved">
      <TabsList variant="line">
        <TabsTrigger value="approved">Approved</TabsTrigger>
        <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        <TabsTrigger value="rejected">Rejected</TabsTrigger>
      </TabsList>
      <TabsContent value="approved">
        <InstructorApprovedRequestsTab />
      </TabsContent>
      <TabsContent value="pipeline">
        <InstructorPendingRequestsTab />
      </TabsContent>
      <TabsContent value="rejected">
        <InstructorRejectedRequestsTab />
      </TabsContent>
    </Tabs>
  );
};

export default AdminInstructorsView;
