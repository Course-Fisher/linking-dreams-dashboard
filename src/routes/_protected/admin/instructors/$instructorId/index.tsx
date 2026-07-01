import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DownloadIcon, FileTextIcon } from "lucide-react";

import { EmptyState } from "#/components/shared/empty-state";
import {
	FeatureErrorArt,
	featureGlyphs,
	NotFoundArt,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { SplitNegotiationTab } from "#/features/admin/instructors/components/split-negotiation-tab";
import { getAdminInstructorProfileOptions } from "#/features/admin/instructors/queries";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId/",
)({
	component: AdminInstructorDetailPage,
});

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

function InstructorInfoTab({ profile }: { profile: IAdminInstructorProfile }) {
	const badge = statusBadge(profile.verificationStatus);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex items-center gap-4">
				<Avatar className="size-20">
					<AvatarImage
						src={profile.profileImage ?? undefined}
						alt={profile.user.name}
					/>
					<AvatarFallback className="text-2xl font-bold">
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
			</div>

			{profile.rejectionReason && (
				<div>
					<span className="text-sm text-muted-foreground">
						Rejection Reason
					</span>
					<p className="mt-1 text-sm p-3 rounded bg-destructive/10 text-destructive">
						{profile.rejectionReason}
					</p>
				</div>
			)}
		</div>
	);
}

function InstructorDocumentsTab({
	profile,
}: {
	profile: IAdminInstructorProfile;
}) {
	const docs = profile.documents || [];

	if (docs.length === 0) {
		return (
			<p className="text-sm text-muted-foreground text-center py-8">
				No documents uploaded
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-2">
			{docs.map((doc) => (
				<div
					key={doc.id}
					className="flex items-center justify-between p-3 rounded-lg border"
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

function AdminInstructorDetailPage() {
	const { instructorId } = Route.useParams();
	const {
		data: profile,
		isLoading,
		isError,
		refetch,
	} = useQuery(getAdminInstructorProfileOptions(Number(instructorId)));

	if (isLoading) {
		return (
			<LoadingState
				className="min-h-[400px]"
				glyph={featureGlyphs.instructor}
				label="Loading instructor"
			/>
		);
	}

	if (isError) {
		return (
			<EmptyState
				className="min-h-96"
				art={
					<FeatureErrorArt
						glyph={featureGlyphs.instructor}
						label="Instructor error"
					/>
				}
				title="Something went wrong"
				description="We couldn't load this instructor. Please try again."
				action={
					<Button variant="outline" onClick={() => refetch()}>
						Try again
					</Button>
				}
			/>
		);
	}

	if (!profile) {
		return (
			<EmptyState
				className="min-h-96"
				art={<NotFoundArt />}
				title="Instructor not found"
				description="This instructor may have been removed, or you don't have access to them."
				action={
					<Button asChild>
						<Link to="/admin/instructors">Back to instructors</Link>
					</Button>
				}
			/>
		);
	}

	return (
		<div className="py-4">
			<Card>
				<CardHeader>
					<CardTitle>Instructor Details</CardTitle>
					<CardDescription>
						View instructor information and documents
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Tabs defaultValue="info">
						<TabsList>
							<TabsTrigger value="info">Instructor Information</TabsTrigger>
							<TabsTrigger value="documents">Documents</TabsTrigger>
							<TabsTrigger value="split">Revenue Split</TabsTrigger>
						</TabsList>
						<TabsContent value="info" className="pt-4">
							<InstructorInfoTab profile={profile} />
						</TabsContent>
						<TabsContent value="documents" className="pt-4">
							<InstructorDocumentsTab profile={profile} />
						</TabsContent>
						<TabsContent value="split" className="pt-4">
							<SplitNegotiationTab profileId={profile.id} />
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}
