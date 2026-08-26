import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { useAppForm } from "#/components/form";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { FieldGroup } from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { DocumentList } from "#/features/instructor/onboarding/components/document-list";
import { DocumentEntryList } from "#/features/instructor/onboarding/components/entry-list";
import {
	DocumentsEmptyArt,
	ProfileHeroArt,
} from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { UploadDocumentDialog } from "#/features/instructor/onboarding/components/upload-dialog";
import { useUpdateProfile } from "#/features/instructor/onboarding/mutations";
import {
	labelFor,
	labelsFor,
} from "#/features/instructor/onboarding/onboarding-fields";
import {
	getDocumentsOptions,
	getOnboardingOptionsOptions,
	getProfileOptions,
} from "#/features/instructor/onboarding/queries";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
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
		<ListCard
			fill={false}
			title="Profile"
			description={email}
			action={badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
		>
			<div className="flex items-center gap-4">
				<Avatar className="size-16">
					<AvatarImage src={image} alt={name} />
					<AvatarFallback className="text-xl font-bold uppercase">
						{name.charAt(0)}
					</AvatarFallback>
				</Avatar>
				<div className="flex flex-col gap-1">
					<span className="text-xl font-heading font-medium">{name}</span>
					{status === "rejected" && profile?.rejectionReason && (
						<p className="text-sm text-destructive">
							Reason: {profile.rejectionReason}
						</p>
					)}
				</div>
			</div>
		</ListCard>
	);
}

const basicInfoSchema = z.object({
	headline: z.string(),
	bio: z.string(),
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
			headline: profile?.headline ?? "",
			bio: profile?.bio ?? "",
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

	return (
		<Tabs defaultValue="view">
			<ListCard
				fill={false}
				title="About you"
				description="How you appear to students, and how we reach you."
				action={
					<TabsList>
						<TabsTrigger value="view">View</TabsTrigger>
						<TabsTrigger value="edit">Edit</TabsTrigger>
					</TabsList>
				}
				isLoading={isLoading}
				loading={
					<LoadingState art={<ProfileHeroArt />} text="Loading your profile…" />
				}
			>
				<TabsContent value="view">
					<dl className="flex flex-col gap-3 text-sm">
						<div className="flex flex-col gap-1">
							<dt className="text-muted-foreground">Headline</dt>
							<dd className="font-medium">
								{profile?.headline || (
									<span className="text-muted-foreground">Not set</span>
								)}
							</dd>
						</div>
						<div className="flex flex-col gap-1">
							<dt className="text-muted-foreground">Bio</dt>
							<dd className="font-medium">
								{profile?.bio || (
									<span className="text-muted-foreground">Not set</span>
								)}
							</dd>
						</div>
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
							<form.AppField name="headline">
								{(field) => (
									<field.TextField
										label="Headline"
										placeholder="e.g. I build devs, not just apps."
									/>
								)}
							</form.AppField>

							<form.AppField name="bio">
								{(field) => (
									<field.TextareaField
										label="Bio"
										placeholder="Tell students about yourself…"
									/>
								)}
							</form.AppField>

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
									<field.AttachmentImageField
										label="Profile Image"
										folder="instructor-profiles"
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
			</ListCard>
		</Tabs>
	);
}

function DocumentsSection() {
	const { data: documents, isLoading } = useQuery(getDocumentsOptions());

	return (
		<Tabs defaultValue="view">
			<ListCard
				fill={false}
				title="Documents"
				description="Verification documents for your identity and qualifications."
				action={
					<TabsList>
						<TabsTrigger value="view">View</TabsTrigger>
						<TabsTrigger value="edit">Edit</TabsTrigger>
					</TabsList>
				}
				isLoading={isLoading}
				loading={
					<LoadingState art={<DocumentsEmptyArt />} text="Loading documents…" />
				}
			>
				<TabsContent value="view">
					{!documents || documents.length === 0 ? (
						<EmptyState
							art={<DocumentsEmptyArt />}
							title="No documents uploaded, switch to Edit mode to upload some."
						/>
					) : (
						<DocumentList documents={documents} editable={false} />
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
								title="No documents uploaded, use the button above to add some."
							/>
						) : (
							<DocumentList documents={documents} editable />
						)}
					</div>
				</TabsContent>
			</ListCard>
		</Tabs>
	);
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<div className="flex flex-col gap-1 border-b py-2.5 last:border-b-0">
			<span className="text-xs text-muted-foreground">{label}</span>
			<div className="text-sm">{value}</div>
		</div>
	);
}

function Chips({ items }: { items: string[] }) {
	if (items.length === 0)
		return <span className="text-muted-foreground">Not set</span>;
	return (
		<div className="flex flex-wrap gap-1.5">
			{items.map((item) => (
				<Badge key={item} variant="secondary">
					{item}
				</Badge>
			))}
		</div>
	);
}

function TeachingSection() {
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const { data: opts } = useQuery(getOnboardingOptionsOptions());
	const { data: categories = [] } = useQuery(getCategoriesOptions());

	const categoryNames = (profile?.teachingCategoryIds ?? [])
		.map((id) => categories.find((c) => c.id === id)?.title)
		.filter((title): title is string => !!title);

	return (
		<ListCard
			fill={false}
			title="What you'll teach"
			description="Set during your application, contact support to change it."
			isLoading={isLoading}
			loading={<LoadingState art={<ProfileHeroArt />} text="Loading…" />}
		>
			<Row label="Specialization" value={<Chips items={categoryNames} />} />
			<Row
				label="Teaching levels"
				value={
					<Chips
						items={labelsFor(
							opts?.teachingLevels ?? [],
							profile?.teachingLevels ?? [],
						)}
					/>
				}
			/>
			<Row
				label="Languages"
				value={
					<Chips
						items={labelsFor(
							opts?.teachingLanguages ?? [],
							profile?.teachingLanguages ?? [],
						)}
					/>
				}
			/>
		</ListCard>
	);
}

function BackgroundSection() {
	const { data: documents = [], isLoading } = useQuery(getDocumentsOptions());

	return (
		<ListCard
			fill={false}
			title="Your background"
			description="Qualifications and certifications backing up what you teach."
			isLoading={isLoading}
			loading={<LoadingState art={<DocumentsEmptyArt />} text="Loading…" />}
		>
			<div className="flex flex-col gap-5">
				<DocumentEntryList
					documentType="academics"
					documents={documents}
					addLabel="Add a qualification"
					emptyHint="Add the degree, diploma or certificate that qualifies you to teach."
				/>
				<DocumentEntryList
					documentType="certificates"
					documents={documents}
					addLabel="Add a certification"
					emptyHint="Add any certification that backs up what you teach."
				/>
			</div>
		</ListCard>
	);
}

function TimeSection() {
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const { data: opts } = useQuery(getOnboardingOptionsOptions());

	return (
		<ListCard
			fill={false}
			title="Time and expectations"
			description="What you told us you could give, and what you're hoping for."
			isLoading={isLoading}
			loading={<LoadingState art={<ProfileHeroArt />} text="Loading…" />}
		>
			<Row
				label="Time commitment"
				value={
					profile?.timeCommitment ? (
						labelFor(opts?.timeCommitments ?? [], profile.timeCommitment)
					) : (
						<span className="text-muted-foreground">Not set</span>
					)
				}
			/>
			<Row
				label="Revenue expectation"
				value={
					profile?.revenueExpectation || (
						<span className="text-muted-foreground">Not set</span>
					)
				}
			/>
		</ListCard>
	);
}

function InstructorProfilePage() {
	return (
		<div className="flex h-full min-h-0 flex-1 flex-col py-4">
			<ScrollArea className="h-full">
				<div className="flex flex-col gap-4 pr-4">
					<ProfileHeader />
					<BasicInfoSection />
					<TeachingSection />
					<BackgroundSection />
					<TimeSection />
					<DocumentsSection />
				</div>
			</ScrollArea>
		</div>
	);
}
