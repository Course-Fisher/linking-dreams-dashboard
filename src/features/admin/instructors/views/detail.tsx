import { useQuery } from "@tanstack/react-query";
import {
	CheckCircleIcon,
	DownloadIcon,
	FileTextIcon,
	MailIcon,
	XCircleIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader } from "#/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { VerificationThread } from "#/features/shared/instructor-review/components/verification-thread";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { ApplicationReview } from "../components/application-review";
import { InstructorsEmptyArt } from "../components/instructor-illustrations";
import { KycReview } from "../components/kyc-review";
import { RejectInstructorDialog } from "../components/reject-dialog";
import { useReviewProfile } from "../mutations";
import { getAdminInstructorProfileOptions } from "../queries";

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

function ReviewActions({ profile }: { profile: IAdminInstructorProfile }) {
	const [isApproveOpen, setIsApproveOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);
	const reviewProfile = useReviewProfile({
		onSuccess: () => {
			setIsApproveOpen(false);
			setIsRejectOpen(false);
		},
	});

	const status = profile.verificationStatus;
	const canUpdate = useHasPermission("instructors", "update");

	if (!canUpdate) return null;

	return (
		<div className="flex gap-2">
			{status !== "rejected" && (
				<Button
					size="sm"
					variant="outline"
					className="text-destructive"
					onClick={() => setIsRejectOpen(true)}
				>
					<XCircleIcon />
					Reject
				</Button>
			)}
			{status !== "approved" && (
				<Button size="sm" onClick={() => setIsApproveOpen(true)}>
					<CheckCircleIcon />
					Approve
				</Button>
			)}

			{isApproveOpen && (
				<DeleteDialog
					isOpen={isApproveOpen}
					onOpenChange={setIsApproveOpen}
					isPending={reviewProfile.isPending}
					title="Approve instructor?"
					description="This will grant the instructor access to create and publish courses on the platform."
					confirmLabel="Approve"
					confirmVariant="default"
					onConfirm={() =>
						reviewProfile.mutate({
							id: profile.id,
							payload: { action: "approve" },
						})
					}
				/>
			)}
			{isRejectOpen && (
				<RejectInstructorDialog
					isOpen={isRejectOpen}
					onOpenChange={setIsRejectOpen}
					isPending={reviewProfile.isPending}
					onConfirm={(reason) =>
						reviewProfile.mutate({
							id: profile.id,
							payload: { action: "reject", reason },
						})
					}
				/>
			)}
		</div>
	);
}

function Meta({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex flex-col">
			<span className="text-xs text-muted-foreground">{label}</span>
			<span className="text-sm font-medium">{value}</span>
		</div>
	);
}

function Section({ label, children }: { label: string; children: string }) {
	return (
		<div className="flex flex-col gap-1">
			<h3 className="font-heading text-sm font-bold tracking-tight">{label}</h3>
			<p className="whitespace-pre-line text-sm leading-relaxed">{children}</p>
		</div>
	);
}

export function InstructorDetailView({
	instructorId,
}: {
	instructorId: string;
}) {
	const {
		data: profile,
		isLoading,
		isError,
	} = useQuery(getAdminInstructorProfileOptions(Number(instructorId)));
	const { data: categories = [] } = useQuery(getCategoriesOptions());

	if (isLoading)
		return (
			<LoadingState art={<InstructorsEmptyArt />} text="Loading teacher…" />
		);
	if (isError || !profile)
		return (
			<ErrorState text="We couldn't load this teacher. Please try again." />
		);

	const badge = statusBadge(profile.verificationStatus);
	const docs = profile.documentGroups ?? [];

	return (
		<div className="h-full min-h-0 py-4">
			<Card className="h-full min-h-0">
				<Tabs
					defaultValue="about"
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<CardHeader className="flex flex-col gap-4 border-b">
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div className="flex items-center gap-4">
								<Avatar className="size-14">
									<AvatarImage
										src={profile.profileImage ?? undefined}
										alt={profile.user.name}
									/>
									<AvatarFallback className="text-lg font-bold uppercase">
										{profile.user.name?.charAt(0)}
									</AvatarFallback>
								</Avatar>
								<div className="flex flex-col gap-1">
									<div className="flex items-center gap-2">
										<h2 className="font-heading text-xl font-bold leading-tight">
											{profile.user.name}
										</h2>
										<Badge variant={badge.variant}>{badge.label}</Badge>
									</div>
									{profile.headline ? (
										<p className="text-sm font-medium">{profile.headline}</p>
									) : null}
									<span className="flex items-center gap-1 text-sm text-muted-foreground">
										<MailIcon className="size-3.5" />
										{profile.user.email}
									</span>
								</div>
							</div>
							<ReviewActions profile={profile} />
						</div>

						<div className="flex flex-wrap gap-x-8 gap-y-3">
							<Meta label="Phone" value={profile.phoneNumber || "-"} />
							<Meta label="Joined" value={formatDate(profile.createdAt)} />
							<Meta
								label="Experience"
								value={
									profile.yearsOfExperience != null
										? `${profile.yearsOfExperience} yrs`
										: "-"
								}
							/>
							<Meta label="Verified" value={formatDate(profile.verifiedAt)} />
						</div>

						<TabsList>
							<TabsTrigger value="about">About</TabsTrigger>
							<TabsTrigger value="conversation">Conversation</TabsTrigger>
							<TabsTrigger value="documents">
								Documents ({docs.length})
							</TabsTrigger>
						</TabsList>
					</CardHeader>

					<CardContent className="min-h-0 flex-1 overflow-y-auto py-4">
						<TabsContent value="about" className="mt-0 flex flex-col gap-5">
							{profile.rejectionReason ? (
								<Alert variant="destructive">
									<XCircleIcon />
									<AlertTitle>Rejection reason</AlertTitle>
									<AlertDescription>{profile.rejectionReason}</AlertDescription>
								</Alert>
							) : null}
							{profile.bio ? (
								<Section label="Bio">{profile.bio}</Section>
							) : null}
							{profile.expertiseAreas ? (
								<Section label="Expertise">{profile.expertiseAreas}</Section>
							) : null}
							<KycReview
								legalName={profile.legalName ?? null}
								dateOfBirth={profile.dateOfBirth ?? null}
								identityDocument={
									docs.find((d) => d.documentType === "personal") ?? null
								}
								addressLine={profile.addressLine ?? null}
								city={profile.city ?? null}
								state={profile.state ?? null}
								postalCode={profile.postalCode ?? null}
								country={profile.country ?? null}
								kycStatus={profile.kycStatus ?? "unsubmitted"}
							/>

							{profile.qualifications ? (
								<Section label="Qualifications">
									{profile.qualifications}
								</Section>
							) : null}

							<ApplicationReview profile={profile} categories={categories} />

							{!profile.bio &&
							!profile.expertiseAreas &&
							!profile.qualifications &&
							!profile.rejectionReason ? (
								<p className="text-sm text-muted-foreground">
									No additional profile information provided.
								</p>
							) : null}
						</TabsContent>

						<TabsContent
							value="conversation"
							className="mt-0 flex min-h-0 flex-1 flex-col"
						>
							<VerificationThread
								viewerRole="admin"
								profileId={String(profile.id)}
							/>
						</TabsContent>

						<TabsContent value="documents" className="mt-0">
							{docs.length === 0 ? (
								<p className="py-8 text-center text-sm text-muted-foreground">
									No documents uploaded.
								</p>
							) : (
								<div className="flex flex-col gap-2">
									{docs.map((doc) => (
										<div
											key={doc.id}
											className="flex flex-col gap-2 rounded-lg border p-3"
										>
											<div className="flex min-w-0 items-center gap-2">
												<FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
												<div className="min-w-0">
													<p className="truncate text-sm font-medium">
														{doc.name}
													</p>
													<p className="text-xs capitalize text-muted-foreground">
														{doc.documentType}
													</p>
												</div>
											</div>
											{doc.files.length === 0 ? (
												<p className="text-xs text-muted-foreground">
													No file attached, the details are in the About tab.
												</p>
											) : (
												<div className="flex flex-wrap gap-2">
													{doc.files.map((file, index) => (
														<Button
															key={file.id}
															size="sm"
															variant="outline"
															asChild
														>
															<a
																href={file.downloadUrl ?? file.url}
																target="_blank"
																rel="noopener noreferrer"
															>
																<DownloadIcon />
																{file.name || `File ${index + 1}`}
															</a>
														</Button>
													))}
												</div>
											)}
										</div>
									))}
								</div>
							)}
						</TabsContent>
					</CardContent>
				</Tabs>
			</Card>
		</div>
	);
}
