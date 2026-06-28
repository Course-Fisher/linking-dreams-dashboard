import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { AddMemberDialog } from "../components/add-member-dialog";
import { MembersTable } from "../components/members-table";
import { RolesList } from "../components/roles-list";
import { organizationKeys } from "../constants";
import { useAddMember } from "../mutations";
import {
	getMembersOptions,
	getRolesOptions,
	getUsersOptions,
} from "../queries";

export function TeamView() {
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const { data: users, isLoading: isUsersLoading } = useQuery(
		getUsersOptions(),
	);
	const { data: members } = useQuery(getMembersOptions());
	const addMemberConfig = useAddMember();

	const memberEmails = new Set((members ?? []).map((m) => m.user.email));
	const userOptions = (users ?? [])
		.filter((u) => u.email && !memberEmails.has(u.email))
		.map((u) => ({
			label: u.name ? `${u.name} (${u.email})` : u.email,
			value: u.email,
		}));
	const roleOptions = (roles ?? []).map((role) => ({
		label: role.role,
		value: role.role,
	}));

	const addMemberMutation = useMutation({
		mutationFn: addMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			setIsAddMemberOpen(false);
		},
	});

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
				<AddMemberDialog
					isOpen={isAddMemberOpen}
					onOpenChange={setIsAddMemberOpen}
					userOptions={userOptions}
					roleOptions={roleOptions}
					isUsersLoading={isUsersLoading}
					isPending={addMemberMutation.isPending}
					onSubmit={(value) => addMemberMutation.mutate(value)}
				/>
			)}
		</div>
	);
}
