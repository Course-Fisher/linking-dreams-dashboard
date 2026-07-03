import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import InstructorApprovedRequestsTab from "../components/tabs/approved";
import InstructorRejectedRequestsTab from "../components/tabs/rejected";
import InstructorPendingRequestsTab from "../components/tabs/requests";

const AdminInstructorsView = () => {
	return (
		<Tabs defaultValue="approved" className="min-h-0 flex-1">
			<TabsList variant="line">
				<TabsTrigger value="approved">Approved</TabsTrigger>
				<TabsTrigger value="pipeline">Pipeline</TabsTrigger>
				<TabsTrigger value="rejected">Rejected</TabsTrigger>
			</TabsList>
			<TabsContent value="approved" className="flex min-h-0 flex-col">
				<InstructorApprovedRequestsTab />
			</TabsContent>
			<TabsContent value="pipeline" className="flex min-h-0 flex-col">
				<InstructorPendingRequestsTab />
			</TabsContent>
			<TabsContent value="rejected" className="flex min-h-0 flex-col">
				<InstructorRejectedRequestsTab />
			</TabsContent>
		</Tabs>
	);
};

export default AdminInstructorsView;
