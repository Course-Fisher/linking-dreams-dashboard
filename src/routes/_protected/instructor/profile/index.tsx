import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { useAppForm } from "#/components/form";
import { EmptyState } from "#/components/shared/empty-state";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { SecuritySection } from "#/components/shared/security-section";
import { AttachmentGroup } from "#/components/ui/attachment";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { DocumentItem } from "#/features/instructor/onboarding/components/document-item";
import { DocumentsEmptyArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { UploadDocumentDialog } from "#/features/instructor/onboarding/components/upload-dialog";
import { useUpdateProfile } from "#/features/instructor/onboarding/mutations";
import {
	getDocumentsOptions,
	getProfileOptions,
} from "#/features/instructor/onboarding/queries";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected/instructor/profile/")({
	component: InstructorProfilePage,
	staticData: {
		breadcrumb: "Profile",
	},
});

const VERIFICATION_BADGE: Record<
	string,
	{ label: string; variant: "default" | "secondary" | "destructive" }
> = {
	verified: { label: "Verified", variant: "default" },
	pending: { label: "Pending review", variant: "secondary" },
	rejected: { label: "Rejected", variant: "destructive" },
};

function ProfileHeader() {
	const { data: session } = authClient.useSession();
	const { data: profile } = useQuery(getProfileOptions());

	const name = session?.user.name ?? "Instructor";
	const email = session?.user.email ?? "";
	const image = profile?.profileImage || session?.user.image || undefined;
	const status = profile?.verificationStatus;
	const badge = status ? VERIFICATION_BADGE[status] : undefined;

	return (
		<Card>
			<CardHeader className="flex flex-row items-center gap-4">
				<Avatar className="size-16">
					<AvatarImage src={image} alt={name} />
					<AvatarFallback className="text-xl font-semibold uppercase">
						{name.charAt(0)}
					</AvatarFallback>
				</Avatar>
				<div className="flex flex-col gap-1">
					<div className="flex items-center gap-2">
						<CardTitle className="text-xl">{name}</CardTitle>
						{badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
					</div>
					<CardDescription>{email}</CardDescription>
					{status === "rejected" && profile?.rejectionReason && (
						<p className="mt-1 text-sm text-destructive">
							Reason: {profile.rejectionReason}
						</p>
					)}
				</div>
			</CardHeader>
		</Card>
	);
}

const basicInfoSchema = z.object({
	phoneNumber: z
		.string()
		.refine((value) => value === "" || value.length === 10, {
			message: "Phone number must be 10 digits",
		}),
	profileImage: z.string(),
});

function BasicInfoSection() {
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const updateProfile = useUpdateProfile();

	const form = useAppForm({
		defaultValues: {
			phoneNumber: profile?.phoneNumber ?? "",
			profileImage: profile?.profileImage ?? "",
		},
		validators: {
			onSubmit: basicInfoSchema,
		},
		onSubmit: async ({ value }) => {
			updateProfile.mutate({ payload: value });
		},
	});

	if (isLoading) {
		return (
			<LoadingState
				className="min-h-[200px]"
				glyph={featureGlyphs.student}
				label="Loading profile"
				text="Loading your profile…"
			/>
		);
	}

	return (
		<Tabs defaultValue="view">
			<Card>
				<CardHeader>
					<CardTitle>Basic Information</CardTitle>
					<CardDescription>
						Your phone number and profile image.
					</CardDescription>
					<CardAction>
						<TabsList>
							<TabsTrigger value="view">View</TabsTrigger>
							<TabsTrigger value="edit">Edit</TabsTrigger>
						</TabsList>
					</CardAction>
				</CardHeader>
				<CardContent>
					<TabsContent value="view">
						<dl className="flex flex-col gap-3 text-sm">
							<div className="flex flex-col gap-1">
								<dt className="text-muted-foreground">Phone Number</dt>
								<dd className="font-medium">
									{profile?.phoneNumber || (
										<span className="text-muted-foreground">Not set</span>
									)}
								</dd>
							</div>
							{profile?.profileImage && (
								<div className="flex flex-col gap-1">
									<dt className="text-muted-foreground">Profile Image</dt>
									<dd>
										<Avatar className="size-16">
											<AvatarImage src={profile.profileImage} alt="Profile" />
											<AvatarFallback>-</AvatarFallback>
										</Avatar>
									</dd>
								</div>
							)}
						</dl>
					</TabsContent>
					<TabsContent value="edit">
						<form
							onSubmit={(e) => {
								e.preventDefault();
								e.stopPropagation();
								form.handleSubmit();
							}}
						>
							<FieldGroup>
								<form.AppField name="phoneNumber">
									{(field) => (
										<field.TextField
											label="Phone Number"
											type="tel"
											placeholder="98********"
										/>
									)}
								</form.AppField>

								<form.AppField name="profileImage">
									{(field) => (
										<field.ImageField
											label="Profile Image"
											folder="instructor-profiles"
											previewAspect="square"
											previewClassName="max-w-48"
										/>
									)}
								</form.AppField>
							</FieldGroup>

							<div className="mt-6 flex gap-2">
								<form.AppForm>
									<form.SubmitButton isPending={updateProfile.isPending}>
										Save Changes
									</form.SubmitButton>
								</form.AppForm>
							</div>
						</form>
					</TabsContent>
				</CardContent>
			</Card>
		</Tabs>
	);
}

function DocumentsSection() {
	const { data: documents, isLoading } = useQuery(getDocumentsOptions());

	return (
		<Tabs defaultValue="view">
			<Card>
				<CardHeader>
					<CardTitle>Documents</CardTitle>
					<CardDescription>
						Verification documents for your identity and qualifications.
					</CardDescription>
					<CardAction>
						<TabsList>
							<TabsTrigger value="view">View</TabsTrigger>
							<TabsTrigger value="edit">Edit</TabsTrigger>
						</TabsList>
					</CardAction>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<LoadingState
							className="min-h-[160px]"
							glyph={featureGlyphs.student}
							label="Loading documents"
							text="Loading documents…"
						/>
					) : (
						<>
							<TabsContent value="view">
								{!documents || documents.length === 0 ? (
									<EmptyState
										art={<DocumentsEmptyArt />}
										title="No documents uploaded yet"
										description="Switch to Edit mode to upload your verification documents."
									/>
								) : (
									<AttachmentGroup className="flex-col">
										{documents.map((document) => (
											<DocumentItem
												key={document.id}
												document={document}
												editable={false}
											/>
										))}
									</AttachmentGroup>
								)}
							</TabsContent>
							<TabsContent value="edit">
								<div className="flex flex-col gap-4">
									<div className="flex justify-end">
										<UploadDocumentDialog />
									</div>
									{!documents || documents.length === 0 ? (
										<EmptyState
											art={<DocumentsEmptyArt />}
											title="No documents uploaded yet"
											description="Use the Upload Document button to add your verification documents."
										/>
									) : (
										<AttachmentGroup className="flex-col">
											{documents.map((document) => (
												<DocumentItem
													key={document.id}
													document={document}
													editable
												/>
											))}
										</AttachmentGroup>
									)}
								</div>
							</TabsContent>
						</>
					)}
				</CardContent>
			</Card>
		</Tabs>
	);
}

function InstructorProfilePage() {
	return (
		<div className="flex flex-col gap-4 py-4">
			<ProfileHeader />
			<BasicInfoSection />
			<DocumentsSection />
			<SecuritySection />
		</div>
	);
}
