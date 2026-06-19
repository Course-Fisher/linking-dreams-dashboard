// dashboard/src/features/admin/organization/views/index.tsx
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { AddMemberDialog } from "../components/add-member-dialog";
import { MembersTable } from "../components/members-table";
import { RolesList } from "../components/roles-list";

export function TeamView() {
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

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
							<Button size="sm" onClick={() => setIsAddMemberOpen(true)}>
								<PlusIcon /> Add member
							</Button>
						</CardHeader>
						<CardContent>
							<MembersTable />
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="roles">
					<RolesList />
				</TabsContent>
			</Tabs>

			{isAddMemberOpen && (
				<AddMemberDialog isOpen={isAddMemberOpen} onOpenChange={setIsAddMemberOpen} />
			)}
		</div>
	);
}
