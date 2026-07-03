import { useQuery } from "@tanstack/react-query";
import { MailPlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Button } from "#/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { AddMemberDialog } from "../components/add-member-dialog";
import { InviteMemberDialog } from "../components/invite-member-dialog";
import { MembersTable } from "../components/members-table";
import { PendingInvitationsSection } from "../components/pending-invitations-section";
import { RolesList } from "../components/roles-list";
import { getRolesOptions } from "../queries";

export function TeamView() {
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
	const [isInviteOpen, setIsInviteOpen] = useState(false);
	const { data: roles } = useQuery(getRolesOptions());
	const hasNoRoles = !roles || roles.length === 0;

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
						<MembersTable
							actions={
								<>
									<Button
										size="sm"
										variant="outline"
										disabled={hasNoRoles}
										onClick={() => setIsInviteOpen(true)}
									>
										<MailPlusIcon /> Invite
									</Button>
									<Button
										size="sm"
										disabled={hasNoRoles}
										onClick={() => setIsAddMemberOpen(true)}
									>
										<PlusIcon /> Add
									</Button>
								</>
							}
						/>
						<PendingInvitationsSection />
					</TabsContent>

					<TabsContent value="roles" className="flex flex-col gap-4">
						<RolesList />
					</TabsContent>
				</ListCard>
			</Tabs>

			{isAddMemberOpen && (
				<AddMemberDialog
					isOpen={isAddMemberOpen}
					onOpenChange={setIsAddMemberOpen}
				/>
			)}
			{isInviteOpen && (
				<InviteMemberDialog
					isOpen={isInviteOpen}
					onOpenChange={setIsInviteOpen}
				/>
			)}
		</>
	);
}
