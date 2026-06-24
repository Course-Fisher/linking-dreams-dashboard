import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileTextIcon } from "lucide-react";
import { ImageUpload } from "#/components/shared/image-upload";
import { SecuritySection } from "#/components/shared/security-section";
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
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { DocumentItem } from "#/features/instructor/documents/components/document-item";
import { UploadDocumentDialog } from "#/features/instructor/documents/components/upload-dialog";
import { getDocumentsOptions } from "#/features/instructor/documents/queries";
import { useUpdateProfile } from "#/features/instructor/onboarding/mutations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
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

function BasicInfoTab() {
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const updateProfile = useUpdateProfile();

	const form = useForm({
		defaultValues: {
			phoneNumber: profile?.phoneNumber ?? "",
			profileImage: profile?.profileImage ?? "",
		},
		onSubmit: async ({ value }) => {
			updateProfile.mutate({ payload: value });
		},
	});

	if (isLoading) {
		return (
			<div className="flex min-h-[200px] items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<FieldGroup>
				<form.Field name="phoneNumber">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid;
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Phone Number</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									type="tel"
									aria-invalid={isInvalid}
									placeholder="98********"
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						);
					}}
				</form.Field>

				<form.Field name="profileImage">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid;
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Profile Image</FieldLabel>
								<ImageUpload
									value={field.state.value}
									onChange={field.handleChange}
									onRemove={() => field.handleChange("")}
									folder="instructor-profiles"
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						);
					}}
				</form.Field>
			</FieldGroup>

			<div className="mt-6 flex gap-2">
				<Button type="submit" disabled={updateProfile.isPending}>
					{updateProfile.isPending && <Spinner />}
					Save Changes
				</Button>
			</div>
		</form>
	);
}

function DocumentsTab() {
	const { data: documents, isLoading } = useQuery(getDocumentsOptions());

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-2">
				<p className="text-sm text-muted-foreground">
					Upload documents to verify your identity and qualifications.
				</p>
				<UploadDocumentDialog />
			</div>

			{isLoading ? (
				<div className="flex min-h-[160px] items-center justify-center">
					<Spinner className="size-8" />
				</div>
			) : !documents || documents.length === 0 ? (
				<Empty>
					<FileTextIcon className="size-8 text-muted-foreground" />
					<EmptyTitle>No documents uploaded yet</EmptyTitle>
					<EmptyDescription>
						Use the Upload Document button to add your verification documents.
					</EmptyDescription>
				</Empty>
			) : (
				<ItemGroup>
					{documents.map((document) => (
						<DocumentItem key={document.id} document={document} />
					))}
				</ItemGroup>
			)}
		</div>
	);
}

function InstructorProfilePage() {
	return (
		<div className="flex flex-col gap-4 py-4">
			<ProfileHeader />

			<Card>
				<CardContent className="pt-6">
					<Tabs defaultValue="basic-info">
						<TabsList>
							<TabsTrigger value="basic-info">Basic Information</TabsTrigger>
							<TabsTrigger value="documents">Documents</TabsTrigger>
							<TabsTrigger value="security">Security</TabsTrigger>
						</TabsList>
						<TabsContent value="basic-info" className="pt-4">
							<BasicInfoTab />
						</TabsContent>
						<TabsContent value="documents" className="pt-4">
							<DocumentsTab />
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
