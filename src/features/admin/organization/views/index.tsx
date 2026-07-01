import { MailPlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { AddMemberDialog } from "../components/add-member-dialog";
import { InviteMemberDialog } from "../components/invite-member-dialog";
import { MembersTable } from "../components/members-table";
import { PendingInvitationsSection } from "../components/pending-invitations-section";
import { RolesList } from "../components/roles-list";

export function TeamView() {
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
	const [isInviteOpen, setIsInviteOpen] = useState(false);

	return (
		<div className="py-4">
			<Tabs defaultValue="members">
				<TabsList>
					<TabsTrigger value="members">Members</TabsTrigger>
					<TabsTrigger value="roles">Roles</TabsTrigger>
				</TabsList>

				<TabsContent value="members">
					<Card>
						<CardHeader className="flex items-center justify-between">
							<CardTitle>Team members</CardTitle>
							<div className="flex gap-2">
								<Button
									size="sm"
									variant="outline"
									onClick={() => setIsInviteOpen(true)}
								>
									<MailPlusIcon /> Invite by email
								</Button>
								<Button size="sm" onClick={() => setIsAddMemberOpen(true)}>
									<PlusIcon /> Add existing user
								</Button>
							</div>
						</CardHeader>
						<CardContent className="flex flex-col gap-4">
							<MembersTable />
							<PendingInvitationsSection />
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="roles">
					<RolesList />
				</TabsContent>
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
		</div>
	);
}
