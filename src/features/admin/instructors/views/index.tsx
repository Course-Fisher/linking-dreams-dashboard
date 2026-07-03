import { ListCard } from "#/components/shared/list-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import InstructorApprovedRequestsTab from "../components/tabs/approved";
import InstructorRejectedRequestsTab from "../components/tabs/rejected";
import InstructorPendingRequestsTab from "../components/tabs/requests";

const AdminInstructorsView = () => {
	return (
		<Tabs defaultValue="approved" className="h-full min-h-0 flex-1 py-4">
			<ListCard
				title="Instructors"
				description="Review and manage instructor applications."
				action={
					<TabsList variant="line">
						<TabsTrigger value="approved">Approved</TabsTrigger>
						<TabsTrigger value="pipeline">Pipeline</TabsTrigger>
						<TabsTrigger value="rejected">Rejected</TabsTrigger>
					</TabsList>
				}
			>
				<TabsContent value="approved" className="flex flex-col gap-4">
					<InstructorApprovedRequestsTab />
				</TabsContent>
				<TabsContent value="pipeline" className="flex flex-col gap-4">
					<InstructorPendingRequestsTab />
				</TabsContent>
				<TabsContent value="rejected" className="flex flex-col gap-4">
					<InstructorRejectedRequestsTab />
				</TabsContent>
			</ListCard>
		</Tabs>
	);
};

export default AdminInstructorsView;
