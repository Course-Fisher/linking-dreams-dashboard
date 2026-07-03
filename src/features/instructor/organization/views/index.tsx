import { MailPlusIcon } from "lucide-react";
import { useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Button } from "#/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { InviteMemberDialog } from "../components/invite-member-dialog";
import { MembersTable } from "../components/members-table";
import { PendingInvitationsSection } from "../components/pending-invitations-section";
import { RolesList } from "../components/roles-list";

export function TeamView() {
	const [isInviteOpen, setIsInviteOpen] = useState(false);

	return (
		<>
			<Tabs defaultValue="members" className="h-full min-h-0 flex-1 py-4">
				<ListCard
					title="Team"
					description="Manage members and roles for your organization."
					action={
						<TabsList>
							<TabsTrigger value="members">Members</TabsTrigger>
							<TabsTrigger value="roles">Roles</TabsTrigger>
						</TabsList>
					}
				>
					<TabsContent value="members" className="flex flex-col gap-4">
						<div className="flex justify-end">
							<Button size="sm" onClick={() => setIsInviteOpen(true)}>
								<MailPlusIcon /> Invite by email
							</Button>
						</div>
						<MembersTable />
						<PendingInvitationsSection />
					</TabsContent>

					<TabsContent value="roles" className="flex flex-col gap-4">
						<RolesList />
					</TabsContent>
				</ListCard>
			</Tabs>

			{isInviteOpen && (
				<InviteMemberDialog
					isOpen={isInviteOpen}
					onOpenChange={setIsInviteOpen}
				/>
			)}
		</>
	);
}
