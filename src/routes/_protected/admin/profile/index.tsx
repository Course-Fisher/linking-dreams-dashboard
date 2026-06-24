import { createFileRoute } from "@tanstack/react-router";
import { SecuritySection } from "#/components/shared/security-section";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected/admin/profile/")({
	component: AdminProfilePage,
	staticData: {
		breadcrumb: "Profile",
	},
});

function ReadOnlyField({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex flex-col gap-1">
			<span className="text-sm font-medium text-muted-foreground">{label}</span>
			<span className="text-sm">{value || "—"}</span>
		</div>
	);
}

function AdminProfilePage() {
	const { data: session } = authClient.useSession();
	const user = session?.user;

	const name = user?.name ?? "Admin";
	const email = user?.email ?? "";
	const role = user?.role ?? "admin";

	return (
		<div className="flex flex-col gap-4 py-4">
			<Card>
				<CardHeader className="flex flex-row items-center gap-4">
					<Avatar className="size-16">
						<AvatarImage src={user?.image ?? undefined} alt={name} />
						<AvatarFallback className="text-xl font-semibold uppercase">
							{name.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="flex flex-col gap-1">
						<div className="flex items-center gap-2">
							<CardTitle className="text-xl">{name}</CardTitle>
							<Badge variant="secondary" className="capitalize">
								{role}
							</Badge>
						</div>
						<CardDescription>{email}</CardDescription>
					</div>
				</CardHeader>
			</Card>

			<Card>
				<CardContent className="pt-6">
					<Tabs defaultValue="account">
						<TabsList>
							<TabsTrigger value="account">Account</TabsTrigger>
							<TabsTrigger value="security">Security</TabsTrigger>
						</TabsList>
						<TabsContent value="account" className="pt-4">
							<div className="grid gap-4 sm:grid-cols-2">
								<ReadOnlyField label="Name" value={name} />
								<ReadOnlyField label="Email" value={email} />
								<ReadOnlyField label="Role" value={role} />
							</div>
						</TabsContent>
						<TabsContent value="security" className="pt-4">
							<SecuritySection />
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}
