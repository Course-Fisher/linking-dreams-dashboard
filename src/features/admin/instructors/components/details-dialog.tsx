import { DownloadIcon, FileTextIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { SplitNegotiationTab } from "#/features/admin/instructors/components/split-negotiation-tab";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";

const statusBadge = (
	status: string,
): {
	label: string;
	variant: React.ComponentProps<typeof Badge>["variant"];
} => {
	switch (status) {
		case "approved":
			return { label: "Approved", variant: "default" };
		case "rejected":
			return { label: "Rejected", variant: "destructive" };
		default:
			return { label: "Pending", variant: "secondary" };
	}
};

function InstructorInfo({ profile }: { profile: IAdminInstructorProfile }) {
	const badge = statusBadge(profile.verificationStatus);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex items-center gap-4">
				<Avatar className="size-16">
					<AvatarImage
						src={profile.profileImage ?? undefined}
						alt={profile.user.name}
					/>
					<AvatarFallback className="text-xl font-bold">
						{profile.user.name?.charAt(0)?.toUpperCase()}
					</AvatarFallback>
				</Avatar>
				<div>
					<h3 className="text-lg font-semibold">{profile.user.name}</h3>
					<p className="text-sm text-muted-foreground">{profile.user.email}</p>
					<div className="mt-1">
						<Badge variant={badge.variant}>{badge.label}</Badge>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-4 text-sm">
				<div>
					<span className="text-muted-foreground">Phone</span>
					<p className="font-medium">{profile.phoneNumber || "-"}</p>
				</div>
				<div>
					<span className="text-muted-foreground">Joined</span>
					<p className="font-medium">
						{new Date(profile.createdAt).toLocaleDateString()}
					</p>
				</div>
				<div>
					<span className="text-muted-foreground">Experience</span>
					<p className="font-medium">
						{profile.yearsOfExperience != null
							? `${profile.yearsOfExperience} yrs`
							: "-"}
					</p>
				</div>
				<div>
					<span className="text-muted-foreground">Expertise</span>
					<p className="font-medium">{profile.expertiseAreas || "-"}</p>
				</div>
			</div>

			{profile.bio && (
				<div>
					<span className="text-sm text-muted-foreground">Bio</span>
					<p className="mt-1 text-sm">{profile.bio}</p>
				</div>
			)}

			{profile.qualifications && (
				<div>
					<span className="text-sm text-muted-foreground">Qualifications</span>
					<p className="mt-1 text-sm">{profile.qualifications}</p>
				</div>
			)}

			{profile.rejectionReason && (
				<div>
					<span className="text-sm text-muted-foreground">
						Rejection Reason
					</span>
					<p className="mt-1 rounded bg-destructive/10 p-3 text-sm text-destructive">
						{profile.rejectionReason}
					</p>
				</div>
			)}
		</div>
	);
}

function InstructorDocuments({
	profile,
}: {
	profile: IAdminInstructorProfile;
}) {
	const docs = profile.documents || [];

	if (docs.length === 0) {
		return (
			<p className="py-8 text-center text-sm text-muted-foreground">
				No documents uploaded
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-2">
			{docs.map((doc) => (
				<div
					key={doc.id}
					className="flex items-center justify-between rounded-lg border p-3"
				>
					<div className="flex items-center gap-2">
						<FileTextIcon className="size-4 text-muted-foreground" />
						<div>
							<span className="text-sm font-medium">{doc.name}</span>
							<p className="text-xs text-muted-foreground">{doc.type}</p>
						</div>
					</div>
					<Button size="sm" variant="outline" asChild>
						<a href={doc.downloadUrl} target="_blank" rel="noopener noreferrer">
							<DownloadIcon data-icon="inline-start" />
							Download
						</a>
					</Button>
				</div>
			))}
		</div>
	);
}

export function InstructorDetailsDialog({
	profile,
	trigger,
}: {
	profile: IAdminInstructorProfile;
	trigger: ReactNode;
}) {
	return (
		<Dialog>
			<DialogTrigger asChild>{trigger}</DialogTrigger>
			<DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Instructor Details</DialogTitle>
					<DialogDescription>
						View instructor information and documents
					</DialogDescription>
				</DialogHeader>
				<Tabs defaultValue="info">
					<TabsList>
						<TabsTrigger value="info">Information</TabsTrigger>
						<TabsTrigger value="documents">Documents</TabsTrigger>
						<TabsTrigger value="split">Revenue Split</TabsTrigger>
					</TabsList>
					<TabsContent value="info" className="pt-4">
						<InstructorInfo profile={profile} />
					</TabsContent>
					<TabsContent value="documents" className="pt-4">
						<InstructorDocuments profile={profile} />
					</TabsContent>
					<TabsContent value="split" className="pt-4">
						<SplitNegotiationTab profileId={profile.id} />
					</TabsContent>
				</Tabs>
			</DialogContent>
		</Dialog>
	);
}
