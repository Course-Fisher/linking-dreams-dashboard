"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	BookIcon,
	CheckIcon,
	ClockIcon,
	FileTextIcon,
	SendIcon,
	Trash2Icon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImageUpload } from "#/components/shared/image-upload";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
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
import { cn } from "#/lib/utils";
import { instructorOnboardingFormSchema } from "../schema";

const STEPS = [
	{ title: "Profile", description: "Photo & contact" },
	{ title: "Your Bio", description: "About you" },
	{ title: "Credentials", description: "Experience" },
	{ title: "Documents", description: "Verification" },
];

const STEP_HEADINGS = [
	{
		title: "Set up your profile",
		description:
			"Add a profile photo and contact details so students can recognise you.",
	},
	{
		title: "Tell us about yourself",
		description:
			"Write a bio that showcases your background and teaching style.",
	},
	{
		title: "Your credentials",
		description:
			"Share your qualifications, areas of expertise, and years of experience.",
	},
	{
		title: "Upload documents",
		description:
			"Attach certificates or documents to help verify your credentials. Optional but recommended.",
	},
];

function BrandHeader() {
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
				<BookIcon className="size-4" />
			</div>
			<span className="font-semibold text-sm">Linking Dreams</span>
		</div>
	);
}

function AwaitingReviewState() {
	return (
		<div className="flex min-h-dvh flex-col">
			<header className="border-b px-6 py-4">
				<BrandHeader />
			</header>
			<div className="flex flex-1 items-center justify-center p-8">
				<div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
					<div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
						<ClockIcon className="size-8 text-primary" />
					</div>
					<div className="flex flex-col gap-2">
						<h1 className="text-2xl font-semibold">Application submitted!</h1>
						<p className="text-muted-foreground">
							Your instructor profile is under review. We typically respond
							within 1–3 business days. You&apos;ll receive a notification once
							it&apos;s approved.
						</p>
					</div>
					<Badge variant="secondary" className="px-4 py-1.5">
						Pending Review
					</Badge>
					<div className="w-full rounded-lg border p-4 text-left text-sm">
						<p className="mb-2 font-medium">What happens next?</p>
						<ol className="flex list-inside list-decimal flex-col gap-1.5 text-muted-foreground">
							<li>Our team reviews your profile and documents</li>
							<li>You&apos;ll be notified of the decision</li>
							<li>Once approved, you can start creating courses</li>
						</ol>
					</div>
				</div>
			</div>
		</div>
	);
}

const InstructorOnboardingView = () => {
	const navigate = useNavigate();
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const queryClient = useQueryClient();
	const { data: documents } = useQuery(getDocumentsOptions());
	const [currentStep, setCurrentStep] = useState(0);
	const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
	const [pendingFiles, setPendingFiles] = useState<
		{ id: string; file: File; label: string }[]
	>([]);

	const isRejected = profile?.verificationStatus === "rejected";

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
			bio: profile?.bio ?? "",
			qualifications: profile?.qualifications ?? "",
			expertiseAreas: profile?.expertiseAreas ?? "",
			yearsOfExperience: profile?.yearsOfExperience ?? 0,
			socialLinks: profile?.socialLinks ?? "",
			phoneNumber: profile?.phoneNumber ?? "",
			profileImage: profile?.profileImage ?? "",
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

	const clearFieldError = (field: string) => {
		setStepErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});
	};

	const handleNext = () => {
		const values = form.state.values;
		const errors: Record<string, string> = {};

		if (currentStep === 0) {
			if (!values.profileImage) {
				errors.profileImage = "Profile image is required";
			}
			if (!values.phoneNumber || values.phoneNumber.length !== 10) {
				errors.phoneNumber = "Phone number must be exactly 10 digits";
			}
		} else if (currentStep === 1) {
			if (!values.bio || values.bio.length < 10) {
				errors.bio = "Bio must be at least 10 characters";
			}
		}

		setStepErrors(errors);
		if (Object.keys(errors).length === 0) {
			setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
		}
	};

	const handleBack = () => {
		setStepErrors({});
		setCurrentStep((prev) => Math.max(prev - 1, 0));
	};

	if (isLoading) {
		return (
			<div className="flex min-h-dvh items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	if (profile?.verificationStatus === "pending") {
		return <AwaitingReviewState />;
	}

	if (profile?.verificationStatus === "approved") {
		return null;
	}

	const hasDocuments =
		(documents && documents.length > 0) || pendingFiles.length > 0;

	return (
		<div className="flex min-h-dvh">
			{/* Left branding panel */}
			<aside className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-72 lg:w-80 flex-col justify-between bg-primary p-8 text-primary-foreground">
				<div>
					<div className="mb-12 flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-foreground/15">
							<BookIcon className="size-4" />
						</div>
						<span className="font-semibold text-sm">Linking Dreams</span>
					</div>

					<div className="mb-2">
						<h2 className="text-xl font-semibold leading-tight">
							{isRejected ? "Update your application" : "Become an instructor"}
						</h2>
						<p className="mt-2 text-sm text-primary-foreground/60">
							{isRejected
								? "Review and resubmit your details below."
								: "Complete all 4 steps to submit your application."}
						</p>
					</div>

					<div className="mt-8 flex flex-col">
						{STEPS.map((step, i) => {
							const isCompleted = i < currentStep;
							const isCurrent = i === currentStep;
							return (
								<div key={i}>
									<div
										className={cn(
											"flex items-start gap-3",
											!isCurrent && !isCompleted && "opacity-40",
										)}
									>
										<div
											className={cn(
												"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
												isCurrent
													? "bg-primary-foreground text-primary"
													: isCompleted
														? "bg-primary-foreground/20 text-primary-foreground"
														: "border border-primary-foreground/30 text-primary-foreground",
											)}
										>
											{isCompleted ? (
												<CheckIcon className="size-3.5" />
											) : (
												`0${i + 1}`
											)}
										</div>
										<div className="pt-0.5">
											<p className="text-sm font-medium">{step.title}</p>
											<p className="mt-0.5 text-xs text-primary-foreground/60">
												{step.description}
											</p>
										</div>
									</div>
									{i < STEPS.length - 1 && (
										<div
											className={cn(
												"ml-3.5 my-2.5 h-6 w-px",
												isCompleted
													? "bg-primary-foreground/30"
													: "bg-primary-foreground/15",
											)}
										/>
									)}
								</div>
							);
						})}
					</div>
				</div>

				<p className="text-xs text-primary-foreground/40">
					Share your knowledge with thousands of learners across Nepal.
				</p>
			</aside>

			{/* Right form panel */}
			<main className="flex flex-1 flex-col items-center justify-center min-h-dvh p-6 sm:p-10">
				<div className="w-full max-w-lg">
					{/* Mobile brand header */}
					<div className="mb-8 md:hidden">
						<BrandHeader />
					</div>

					{/* Mobile step progress */}
					<div className="mb-6 flex items-center gap-1.5 md:hidden">
						{STEPS.map((_, i) => (
							<div
								key={i}
								className={cn(
									"h-1 flex-1 rounded-full transition-colors",
									i <= currentStep ? "bg-primary" : "bg-muted",
								)}
							/>
						))}
					</div>

					{isRejected && profile?.rejectionReason && (
						<Alert variant="destructive" className="mb-6">
							<AlertTitle>Rejection reason</AlertTitle>
							<AlertDescription>{profile.rejectionReason}</AlertDescription>
						</Alert>
					)}

					{/* Step heading */}
					<div className="mb-8">
						<p className="mb-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">
							Step {currentStep + 1} of {STEPS.length}
						</p>
						<h1 className="text-2xl font-semibold tracking-tight">
							{STEP_HEADINGS[currentStep].title}
						</h1>
						<p className="mt-2 text-muted-foreground">
							{STEP_HEADINGS[currentStep].description}
						</p>
					</div>

					<form
						id="instructor-onboarding-form"
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
					>
						{/* ─── Step 0: Profile photo + contact ────────────── */}
						{currentStep === 0 && (
							<FieldGroup>
								<form.Field name="profileImage">
									{(field) => {
										const hasError =
											!!stepErrors.profileImage ||
											(field.state.meta.isTouched && !field.state.meta.isValid);
										return (
											<Field data-invalid={hasError}>
												<FieldLabel htmlFor={field.name}>
													Profile photo{" "}
													<span className="text-destructive">*</span>
												</FieldLabel>
												<ImageUpload
													value={field.state.value}
													onChange={(v) => {
														field.handleChange(v);
														clearFieldError("profileImage");
													}}
													onRemove={() => {
														field.handleChange("");
														clearFieldError("profileImage");
													}}
													folder="instructor-profiles"
												/>
												{hasError && (
													<FieldError
														errors={
															stepErrors.profileImage
																? [stepErrors.profileImage]
																: field.state.meta.errors
														}
													/>
												)}
											</Field>
										);
									}}
								</form.Field>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.Field name="phoneNumber">
										{(field) => {
											const hasError =
												!!stepErrors.phoneNumber ||
												(field.state.meta.isTouched &&
													!field.state.meta.isValid);
											return (
												<Field data-invalid={hasError}>
													<FieldLabel htmlFor={field.name}>
														Phone number{" "}
														<span className="text-destructive">*</span>
													</FieldLabel>
													<Input
														id={field.name}
														name={field.name}
														value={field.state.value}
														onBlur={field.handleBlur}
														onChange={(e) => {
															field.handleChange(e.target.value);
															clearFieldError("phoneNumber");
														}}
														type="tel"
														aria-invalid={hasError}
														placeholder="98XXXXXXXX"
													/>
													{hasError && (
														<FieldError
															errors={
																stepErrors.phoneNumber
																	? [stepErrors.phoneNumber]
																	: field.state.meta.errors
															}
														/>
													)}
												</Field>
											);
										}}
									</form.Field>

									<form.Field name="socialLinks">
										{(field) => (
											<Field>
												<FieldLabel htmlFor={field.name}>
													Social / portfolio link
												</FieldLabel>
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
							</FieldGroup>
						)}

						{/* ─── Step 1: Bio ─────────────────────────────────── */}
						{currentStep === 1 && (
							<FieldGroup>
								<form.Field name="bio">
									{(field) => {
										const hasError =
											!!stepErrors.bio ||
											(field.state.meta.isTouched && !field.state.meta.isValid);
										const charCount = field.state.value.length;
										return (
											<Field data-invalid={hasError}>
												<div className="flex items-center justify-between">
													<FieldLabel htmlFor={field.name}>
														Bio <span className="text-destructive">*</span>
													</FieldLabel>
													<span className="text-xs text-muted-foreground">
														{charCount} chars
													</span>
												</div>
												<Textarea
													id={field.name}
													name={field.name}
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(e) => {
														field.handleChange(e.target.value);
														clearFieldError("bio");
													}}
													placeholder="Tell students about your background, experience, and what makes you a great teacher..."
													aria-invalid={hasError}
													rows={7}
												/>
												<FieldDescription>
													Minimum 10 characters. A strong bio builds student
													trust.
												</FieldDescription>
												{hasError && (
													<FieldError
														errors={
															stepErrors.bio
																? [stepErrors.bio]
																: field.state.meta.errors
														}
													/>
												)}
											</Field>
										);
									}}
								</form.Field>
							</FieldGroup>
						)}

						{/* ─── Step 2: Credentials ─────────────────────────── */}
						{currentStep === 2 && (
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

									<form.Field name="yearsOfExperience">
										{(field) => (
											<Field>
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
								</div>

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
												placeholder="Web Development, Data Science, UI/UX Design"
											/>
											<FieldDescription>
												Separate multiple areas with commas.
											</FieldDescription>
										</Field>
									)}
								</form.Field>
							</FieldGroup>
						)}

						{/* ─── Step 3: Documents ───────────────────────────── */}
						{currentStep === 3 && (
							<FieldGroup>
								<button
									type="button"
									onDragOver={(e) => e.preventDefault()}
									onDrop={handleDrop}
									className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-muted-foreground/30 p-10 transition-colors hover:border-primary/50 hover:bg-muted/30"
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
									<div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
										<UploadIcon className="size-6 text-muted-foreground" />
									</div>
									<div className="text-center">
										<p className="text-sm font-medium">
											Drag & drop files here
										</p>
										<p className="mt-1 text-xs text-muted-foreground">
											or click to browse — PDF, DOC, DOCX, JPG, PNG
										</p>
									</div>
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
									<Empty className="border border-dashed py-6">
										<EmptyHeader>
											<EmptyMedia variant="icon">
												<FileTextIcon />
											</EmptyMedia>
											<EmptyTitle>No documents added yet</EmptyTitle>
											<EmptyDescription>
												Documents help verify your credentials and speed up
												approval.
											</EmptyDescription>
										</EmptyHeader>
									</Empty>
								)}
							</FieldGroup>
						)}

						<div className="mt-8 flex items-center justify-between">
							<Button
								type="button"
								variant="ghost"
								onClick={handleBack}
								disabled={currentStep === 0}
							>
								<ArrowLeftIcon className="size-4" />
								Back
							</Button>

							{currentStep < STEPS.length - 1 ? (
								<Button type="button" onClick={handleNext}>
									Next
									<ArrowRightIcon className="size-4" />
								</Button>
							) : (
								<Button type="submit" disabled={isPending}>
									{isPending ? <Spinner /> : <SendIcon className="size-4" />}
									{isRejected ? "Resubmit for Review" : "Submit for Review"}
								</Button>
							)}
						</div>
					</form>
				</div>
			</main>
		</div>
	);
};

export default InstructorOnboardingView;
