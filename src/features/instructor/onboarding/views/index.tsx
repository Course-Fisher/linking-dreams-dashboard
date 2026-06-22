import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	CheckCircle2Icon,
	FileTextIcon,
	Trash2Icon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImageUpload } from "#/components/shared/image-upload";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSeparator,
	FieldSet,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { instructorDocumentsKeys } from "#/features/instructor/documents/constants";
import { getDocumentsOptions } from "#/features/instructor/documents/queries";
import { deleteDocument } from "#/features/instructor/documents/services";
import {
	useCreateProfile,
	useUpdateProfile,
} from "#/features/instructor/onboarding/mutations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { instructorOnboardingFormSchema } from "../schema";

function AwaitingReviewState() {
	return (
		<Empty className="min-h-[60vh]">
			<EmptyHeader>
				<EmptyMedia variant="icon" className="bg-green-100 text-green-600">
					<CheckCircle2Icon />
				</EmptyMedia>
				<EmptyTitle>Profile Submitted</EmptyTitle>
				<EmptyDescription>
					Your instructor profile is under review. We&apos;ll notify you once
					it&apos;s approved.
				</EmptyDescription>
			</EmptyHeader>
			<Badge
				variant="secondary"
				className="bg-yellow-100 text-yellow-800 border-yellow-300"
			>
				Pending Review
			</Badge>
		</Empty>
	);
}

const InstructorOnboardingView = () => {
	const navigate = useNavigate();
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const queryClient = useQueryClient();
	const { data: documents } = useQuery(getDocumentsOptions());
	const [pendingFiles, setPendingFiles] = useState<
		{ id: string; file: File; label: string }[]
	>([]);

	const isRejected = profile?.verificationStatus === "rejected";

	// Redirect approved users
	useEffect(() => {
		if (profile?.verificationStatus === "approved") {
			navigate({ to: "/instructor" });
		}
	}, [profile, navigate]);

	const deleteMutation = useMutation({
		mutationFn: (id: number) => deleteDocument(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
			toast.success("Document removed");
		},
	});

	const createMutation = useCreateProfile();
	const updateMutation = useUpdateProfile();
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useForm({
		defaultValues: {
			bio: isRejected ? (profile?.bio ?? "") : "",
			qualifications: isRejected ? (profile?.qualifications ?? "") : "",
			expertiseAreas: isRejected ? (profile?.expertiseAreas ?? "") : "",
			yearsOfExperience: isRejected ? (profile?.yearsOfExperience ?? 0) : 0,
			socialLinks: isRejected ? (profile?.socialLinks ?? "") : "",
			phoneNumber: isRejected ? (profile?.phoneNumber ?? "") : "",
			profileImage: isRejected ? (profile?.profileImage ?? "") : "",
		},
		validators: {
			onSubmit: instructorOnboardingFormSchema,
		},
		onSubmit: async ({ value }) => {
			const files = pendingFiles.map((pending) => ({
				file: pending.file,
				label: pending.label,
			}));
			if (profile) {
				updateMutation.mutate(
					{ payload: value, files },
					{ onSuccess: () => setPendingFiles([]) },
				);
			} else {
				createMutation.mutate(
					{ payload: value, files },
					{ onSuccess: () => setPendingFiles([]) },
				);
			}
		},
	});

	const addFiles = (files: FileList | null) => {
		if (!files || files.length === 0) return;
		setPendingFiles((prev) => [
			...prev,
			...Array.from(files).map((file) => ({
				id: crypto.randomUUID(),
				file,
				label: file.name.replace(/\.[^/.]+$/, ""),
			})),
		]);
	};

	const relabelPendingFile = (id: string, label: string) => {
		setPendingFiles((prev) =>
			prev.map((pending) =>
				pending.id === id ? { ...pending, label } : pending,
			),
		);
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		addFiles(e.dataTransfer.files);
	};

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		addFiles(e.target.files);
		e.target.value = "";
	};

	const removePendingFile = (id: string) => {
		setPendingFiles((prev) => prev.filter((pending) => pending.id !== id));
	};

	// ── Loading state ──────────────────────────────────────────────
	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-screen">
				<Spinner className="size-8" />
			</div>
		);
	}

	// ── Pending state ──────────────────────────────────────────────
	if (profile?.verificationStatus === "pending") {
		return <AwaitingReviewState />;
	}

	// ── Approved (redirect handled in useEffect) ──────────────────
	if (profile?.verificationStatus === "approved") {
		return null;
	}

	const hasDocuments =
		(documents && documents.length > 0) || pendingFiles.length > 0;

	// ── No profile / rejected → show form ──────────────────────────
	return (
		<div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
			<div className="space-y-1.5">
				<h1 className="text-2xl font-semibold tracking-tight">
					Complete your instructor profile
				</h1>
				<p className="text-muted-foreground">
					Tell us about yourself and upload your qualification documents.
					Everything is submitted together for review.
				</p>
			</div>

			{isRejected && profile?.rejectionReason && (
				<div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
					<p className="font-medium">Your profile was rejected</p>
					<p className="mt-1">{profile.rejectionReason}</p>
				</div>
			)}

			<form
				id="instructor-onboarding-form"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<div className="space-y-8">
					<FieldSet>
						<FieldLegend>Personal information</FieldLegend>
						<FieldDescription>
							This is how students will get to know you.
						</FieldDescription>
						<FieldGroup>
							<form.Field name="bio">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Bio</FieldLabel>
											<Textarea
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="Tell students about your background and teaching experience"
												aria-invalid={isInvalid}
												rows={4}
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.Field name="phoneNumber">
									{(field) => {
										const isInvalid =
											field.state.meta.isTouched && !field.state.meta.isValid;
										return (
											<Field data-invalid={isInvalid}>
												<FieldLabel htmlFor={field.name}>
													Phone Number
												</FieldLabel>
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
												{isInvalid && (
													<FieldError errors={field.state.meta.errors} />
												)}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="socialLinks">
									{(field) => (
										<Field>
											<FieldLabel htmlFor={field.name}>Social links</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="https://linkedin.com/in/you"
											/>
										</Field>
									)}
								</form.Field>
							</div>

							<form.Field name="profileImage">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Profile Image
											</FieldLabel>
											<ImageUpload
												value={field.state.value}
												onChange={field.handleChange}
												onRemove={() => field.handleChange("")}
												folder="instructor-profiles"
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									);
								}}
							</form.Field>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Professional details</FieldLegend>
						<FieldDescription>
							Help admins evaluate your teaching credentials.
						</FieldDescription>
						<FieldGroup>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.Field name="qualifications">
									{(field) => (
										<Field>
											<FieldLabel htmlFor={field.name}>
												Qualifications
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="M.Sc. Computer Science"
											/>
										</Field>
									)}
								</form.Field>

								<form.Field name="expertiseAreas">
									{(field) => (
										<Field>
											<FieldLabel htmlFor={field.name}>
												Areas of expertise
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												placeholder="Web Development, Data Science"
											/>
										</Field>
									)}
								</form.Field>
							</div>

							<form.Field name="yearsOfExperience">
								{(field) => (
									<Field className="sm:max-w-[50%]">
										<FieldLabel htmlFor={field.name}>
											Years of experience
										</FieldLabel>
										<Input
											id={field.name}
											name={field.name}
											type="number"
											min={0}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) =>
												field.handleChange(Number(e.target.value))
											}
										/>
									</Field>
								)}
							</form.Field>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Qualification documents</FieldLegend>
						<FieldDescription>
							PDF, DOC, DOCX, JPG or PNG — uploaded when you submit.
						</FieldDescription>
						<FieldGroup>
							<button
								type="button"
								onDragOver={(e) => e.preventDefault()}
								onDrop={handleDrop}
								className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/30 p-6 transition-colors hover:border-muted-foreground/50"
								onClick={() => {
									document.getElementById("doc-upload-input")?.click();
								}}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										e.preventDefault();
										document.getElementById("doc-upload-input")?.click();
									}
								}}
							>
								<UploadIcon className="size-6 text-muted-foreground" />
								<p className="text-sm text-muted-foreground">
									Drag files here or click to select
								</p>
								<Input
									id="doc-upload-input"
									type="file"
									multiple
									accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
									className="hidden"
									onChange={handleFileSelect}
								/>
							</button>

							{hasDocuments ? (
								<ItemGroup>
									{documents?.map((doc) => (
										<Item key={doc.id} variant="outline">
											<ItemMedia variant="icon">
												<FileTextIcon />
											</ItemMedia>
											<ItemContent>
												<ItemTitle>{doc.name}</ItemTitle>
											</ItemContent>
											<ItemActions>
												<Button
													type="button"
													size="sm"
													variant="ghost"
													onClick={() => deleteMutation.mutate(doc.id)}
													disabled={deleteMutation.isPending}
												>
													<Trash2Icon className="size-4 text-destructive" />
												</Button>
											</ItemActions>
										</Item>
									))}

									{pendingFiles.map((pending) => (
										<Item
											key={pending.id}
											variant="outline"
											className="border-dashed"
										>
											<ItemMedia variant="icon">
												<FileTextIcon />
											</ItemMedia>
											<ItemContent className="gap-1.5">
												<Input
													value={pending.label}
													onChange={(e) =>
														relabelPendingFile(pending.id, e.target.value)
													}
													placeholder="Label this document"
													className="h-8"
												/>
												<span className="text-xs text-muted-foreground">
													{pending.file.name}
												</span>
											</ItemContent>
											<ItemActions>
												<Badge variant="outline">Pending upload</Badge>
												<Button
													type="button"
													size="sm"
													variant="ghost"
													onClick={() => removePendingFile(pending.id)}
												>
													<XIcon className="size-4 text-destructive" />
												</Button>
											</ItemActions>
										</Item>
									))}
								</ItemGroup>
							) : (
								<Empty className="border border-dashed py-8">
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<FileTextIcon />
										</EmptyMedia>
										<EmptyTitle>No documents added yet</EmptyTitle>
									</EmptyHeader>
								</Empty>
							)}
						</FieldGroup>
					</FieldSet>
				</div>

				<div className="mt-6 flex justify-end">
					<Button type="submit" disabled={isPending} size="lg">
						{isPending && <Spinner />}
						{isRejected ? "Resubmit for Review" : "Submit for Review"}
					</Button>
				</div>
			</form>
		</div>
	);
};

export default InstructorOnboardingView;
