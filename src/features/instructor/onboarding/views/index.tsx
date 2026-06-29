"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	AwardIcon,
	BookIcon,
	BriefcaseIcon,
	CheckIcon,
	ClockIcon,
	FileTextIcon,
	GlobeIcon,
	LogOutIcon,
	PhoneIcon,
	PlusIcon,
	SendIcon,
	Trash2Icon,
	UploadIcon,
	UserIcon,
	XIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAppForm } from "#/components/form";
import { DocTitleInput } from "#/components/shared/doc-title-input";
import { ImageUpload } from "#/components/shared/image-upload";
import { RichTextEditor } from "#/components/tiptap";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentGroup,
	AttachmentMedia,
	AttachmentTitle,
} from "#/components/ui/attachment";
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
import { Separator } from "#/components/ui/separator";
import { Spinner } from "#/components/ui/spinner";
import { instructorDocumentsKeys } from "#/features/instructor/documents/constants";
import { getDocumentsOptions } from "#/features/instructor/documents/queries";
import { deleteDocument } from "#/features/instructor/documents/services";
import {
	useCreateProfile,
	useUpdateProfile,
} from "#/features/instructor/onboarding/mutations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { useSignOut } from "#/hooks/use-sign-out";
import { cn } from "#/lib/utils";
import { instructorOnboardingFormSchema } from "../schema";

// ─── types ────────────────────────────────────────────────────────────────────

type QualCategory = "education" | "experience" | "certification" | "other";

interface QualEntry {
	id: string;
	category: QualCategory;
	fields: Record<string, string>;
}

interface SocialEntry {
	id: string;
	key: string;
	value: string;
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function parseSocial(raw: string | null): SocialEntry[] {
	try {
		const obj = raw ? JSON.parse(raw) : {};
		if (typeof obj !== "object" || Array.isArray(obj)) return [];
		return Object.entries(obj as Record<string, string>).map(
			([key, value]) => ({
				id: crypto.randomUUID(),
				key,
				value,
			}),
		);
	} catch {
		return [];
	}
}

function parseQuals(raw: string | null): QualEntry[] {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		// new structured format
		if (parsed[0] && typeof parsed[0] === "object" && "category" in parsed[0]) {
			return (parsed as QualEntry[]).map((e) => ({
				...e,
				id: e.id ?? crypto.randomUUID(),
			}));
		}
		// legacy: array of strings
		return (parsed as string[]).map((s) => ({
			id: crypto.randomUUID(),
			category: "other" as QualCategory,
			fields: { description: s },
		}));
	} catch {
		return [];
	}
}

function stripHtml(html: string) {
	return html.replace(/<[^>]*>/g, "").trim();
}

function qualLabel(entry: QualEntry): string {
	const f = entry.fields;
	if (entry.category === "education")
		return [f.degree, f.institution, f.year].filter(Boolean).join(" · ");
	if (entry.category === "experience")
		return [f.title, f.organization, f.duration].filter(Boolean).join(" · ");
	if (entry.category === "certification")
		return [f.name, f.issuer, f.year].filter(Boolean).join(" · ");
	return f.description || "Other";
}

// ─── config ───────────────────────────────────────────────────────────────────

const STEPS = [
	{ title: "Profile", description: "Photo & contact" },
	{ title: "Bio", description: "About yourself" },
	{ title: "Credentials", description: "Education & experience" },
	{ title: "Social", description: "Links & portfolio" },
	{ title: "Documents", description: "Verification" },
	{ title: "Review", description: "Confirm & submit" },
];

const STEP_HEADINGS = [
	{
		title: "Set up your profile",
		description:
			"A clear photo and phone number help students connect with you.",
	},
	{
		title: "Tell us about yourself",
		description: "Write a compelling bio that showcases your teaching style.",
	},
	{
		title: "Your credentials",
		description: "Add your education, experience, and certifications.",
	},
	{
		title: "Social & portfolio links",
		description:
			"Add any links that apply — key can be anything (e.g. LinkedIn, YouTube).",
	},
	{
		title: "Upload documents",
		description:
			"Attach certificates to verify your credentials. Optional but recommended.",
	},
	{
		title: "Review your application",
		description: "Everything look right? Submit when you're ready.",
	},
];

const QUAL_CATEGORIES: {
	value: QualCategory;
	label: string;
	icon: React.ElementType;
	fields: { key: string; label: string; placeholder: string }[];
}[] = [
	{
		value: "education",
		label: "Education",
		icon: BookIcon,
		fields: [
			{
				key: "degree",
				label: "Degree / Course",
				placeholder: "e.g. B.Sc Computer Science",
			},
			{
				key: "institution",
				label: "Institution",
				placeholder: "e.g. Tribhuvan University",
			},
			{ key: "year", label: "Year", placeholder: "e.g. 2020" },
		],
	},
	{
		value: "experience",
		label: "Experience",
		icon: BriefcaseIcon,
		fields: [
			{
				key: "title",
				label: "Title / Role",
				placeholder: "e.g. Senior Software Engineer",
			},
			{
				key: "organization",
				label: "Company / Organization",
				placeholder: "e.g. Acme Corp",
			},
			{ key: "duration", label: "Duration", placeholder: "e.g. 2018 – 2022" },
		],
	},
	{
		value: "certification",
		label: "Certification",
		icon: AwardIcon,
		fields: [
			{
				key: "name",
				label: "Certificate name",
				placeholder: "e.g. AWS Certified Developer",
			},
			{
				key: "issuer",
				label: "Issuing body",
				placeholder: "e.g. Amazon Web Services",
			},
			{ key: "year", label: "Year", placeholder: "e.g. 2023" },
		],
	},
	{
		value: "other",
		label: "Other",
		icon: GlobeIcon,
		fields: [
			{
				key: "description",
				label: "Description",
				placeholder: "Describe this credential",
			},
		],
	},
];

const CATEGORY_MAP = Object.fromEntries(
	QUAL_CATEGORIES.map((c) => [c.value, c]),
);

// ─── sub-components ───────────────────────────────────────────────────────────

function BrandLogo() {
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
				<BookIcon className="size-4" />
			</div>
			<span className="font-semibold text-sm tracking-tight">
				Linking Dreams
			</span>
		</div>
	);
}

function AwaitingReviewState({ onSignOut }: { onSignOut: () => void }) {
	return (
		<div className="flex min-h-dvh flex-col">
			<header className="flex items-center justify-between border-b px-6 py-4">
				<BrandLogo />
				<Button variant="ghost" size="sm" onClick={onSignOut}>
					<LogOutIcon className="size-4" />
					Sign out
				</Button>
			</header>
			<div className="flex flex-1 items-center justify-center p-8">
				<div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
					<div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/20">
						<ClockIcon className="size-8 text-amber-600 dark:text-amber-400" />
					</div>
					<div className="space-y-2">
						<h1 className="text-2xl font-semibold tracking-tight">
							Application submitted!
						</h1>
						<p className="text-sm text-muted-foreground leading-relaxed">
							Your profile is under review. We typically respond within 1–3
							business days.
						</p>
					</div>
					<Badge variant="secondary" className="px-4 py-1.5">
						Pending Review
					</Badge>
					<div className="w-full rounded-xl border bg-muted/30 p-5 text-left text-sm">
						<p className="mb-3 font-medium text-sm">What happens next?</p>
						<ol className="space-y-2 text-muted-foreground list-decimal list-inside">
							<li>Our team reviews your profile and documents</li>
							<li>You'll receive a notification with the decision</li>
							<li>Once approved, you can start creating courses</li>
						</ol>
					</div>
					<Button
						variant="ghost"
						size="sm"
						onClick={onSignOut}
						className="text-muted-foreground"
					>
						<LogOutIcon className="size-4" />
						Sign out
					</Button>
				</div>
			</div>
		</div>
	);
}

// ─── main ─────────────────────────────────────────────────────────────────────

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

	// qualifications state
	const [qualEntries, setQualEntries] = useState<QualEntry[]>([]);
	const [draftCategory, setDraftCategory] = useState<QualCategory>("education");
	const [draftFields, setDraftFields] = useState<Record<string, string>>({});
	const [showQualForm, setShowQualForm] = useState(false);

	// social links state
	const [socialEntries, setSocialEntries] = useState<SocialEntry[]>([]);
	const [draftSocialKey, setDraftSocialKey] = useState("");
	const [draftSocialValue, setDraftSocialValue] = useState("");

	const fileInputRef = useRef<HTMLInputElement>(null);
	const handleSignOut = useSignOut();
	const isRejected = profile?.verificationStatus === "rejected";

	useEffect(() => {
		if (profile?.verificationStatus === "approved") {
			navigate({ to: "/instructor" });
		}
	}, [profile, navigate]);

	useEffect(() => {
		if (profile?.qualifications)
			setQualEntries(parseQuals(profile.qualifications));
	}, [profile?.qualifications]);

	useEffect(() => {
		if (profile?.socialLinks)
			setSocialEntries(parseSocial(profile.socialLinks));
	}, [profile?.socialLinks]);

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

	const form = useAppForm({
		defaultValues: {
			profileImage: profile?.profileImage ?? "",
			phoneNumber: profile?.phoneNumber ?? "",
			bio: profile?.bio ?? "",
			expertiseAreas: profile?.expertiseAreas ?? "",
			yearsOfExperience: profile?.yearsOfExperience ?? 0,
		},
		validators: { onSubmit: instructorOnboardingFormSchema },
		onSubmit: async ({ value }) => {
			const socialObj = Object.fromEntries(
				socialEntries
					.filter((e) => e.key.trim() && e.value.trim())
					.map((e) => [e.key.trim(), e.value.trim()]),
			);

			// strip id before storing
			const qualsToStore = qualEntries.map(({ id: _id, ...rest }) => rest);

			const payload = {
				...value,
				qualifications:
					qualsToStore.length > 0 ? JSON.stringify(qualsToStore) : undefined,
				socialLinks:
					Object.keys(socialObj).length > 0
						? JSON.stringify(socialObj)
						: undefined,
			};

			const files = pendingFiles.map((p) => ({ file: p.file, label: p.label }));

			if (profile) {
				updateMutation.mutate(
					{ payload, files },
					{ onSuccess: () => setPendingFiles([]) },
				);
			} else {
				createMutation.mutate(
					{ payload, files },
					{ onSuccess: () => setPendingFiles([]) },
				);
			}
		},
	});

	// ── qual helpers ──
	const currentCategoryDef = CATEGORY_MAP[draftCategory];

	const commitQual = () => {
		const hasAnyField = currentCategoryDef.fields.some((f) =>
			draftFields[f.key]?.trim(),
		);
		if (!hasAnyField) return;
		setQualEntries((prev) => [
			...prev,
			{
				id: crypto.randomUUID(),
				category: draftCategory,
				fields: { ...draftFields },
			},
		]);
		setDraftFields({});
		setShowQualForm(false);
	};

	const removeQual = (id: string) =>
		setQualEntries((prev) => prev.filter((e) => e.id !== id));

	// ── social helpers ──
	const commitSocial = () => {
		if (!draftSocialKey.trim() || !draftSocialValue.trim()) return;
		setSocialEntries((prev) => [
			...prev,
			{
				id: crypto.randomUUID(),
				key: draftSocialKey.trim(),
				value: draftSocialValue.trim(),
			},
		]);
		setDraftSocialKey("");
		setDraftSocialValue("");
	};

	const removeSocial = (id: string) =>
		setSocialEntries((prev) => prev.filter((e) => e.id !== id));

	// ── document helpers ──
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

	const relabelFile = (id: string, label: string) =>
		setPendingFiles((prev) =>
			prev.map((p) => (p.id === id ? { ...p, label } : p)),
		);

	const removeFile = (id: string) =>
		setPendingFiles((prev) => prev.filter((p) => p.id !== id));

	const clearFieldError = (field: string) =>
		setStepErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});

	// ── navigation ──
	const handleNext = () => {
		const values = form.state.values;
		const errors: Record<string, string> = {};

		if (currentStep === 0) {
			if (!values.profileImage)
				errors.profileImage = "Profile image is required";
			if (!values.phoneNumber || values.phoneNumber.length !== 10)
				errors.phoneNumber = "Phone number must be exactly 10 digits";
		} else if (currentStep === 1) {
			if (stripHtml(values.bio).length < 10)
				errors.bio = "Bio must be at least 10 characters";
		}

		setStepErrors(errors);
		if (Object.keys(errors).length === 0)
			setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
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

	if (profile?.verificationStatus === "pending")
		return <AwaitingReviewState onSignOut={handleSignOut} />;
	if (profile?.verificationStatus === "approved") return null;

	const hasDocuments =
		(documents && documents.length > 0) || pendingFiles.length > 0;
	const fv = form.state.values;

	return (
		<div className="flex min-h-dvh">
			{/* ── Left sidebar ── */}
			<aside className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-68 lg:w-76 flex-col justify-between bg-primary p-8 text-primary-foreground">
				<div>
					<div className="mb-10 flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-foreground/15">
							<BookIcon className="size-4" />
						</div>
						<span className="font-semibold text-sm">Linking Dreams</span>
					</div>

					<h2 className="text-lg font-semibold leading-tight">
						{isRejected ? "Update your application" : "Become an instructor"}
					</h2>
					<p className="mt-1.5 text-sm text-primary-foreground/55">
						{isRejected
							? "Review the feedback and resubmit."
							: "Complete each step to submit your application."}
					</p>

					<nav className="mt-8 flex flex-col">
						{STEPS.map((step, i) => {
							const done = i < currentStep;
							const active = i === currentStep;
							return (
								<div key={i}>
									<div
										className={cn(
											"flex items-center gap-3",
											!active && !done && "opacity-35",
										)}
									>
										<div
											className={cn(
												"flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors",
												active
													? "bg-primary-foreground text-primary"
													: done
														? "bg-primary-foreground/25 text-primary-foreground"
														: "border border-primary-foreground/25 text-primary-foreground",
											)}
										>
											{done ? <CheckIcon className="size-3" /> : String(i + 1)}
										</div>
										<div>
											<p className="text-sm font-medium leading-none">
												{step.title}
											</p>
											<p className="mt-0.5 text-[11px] text-primary-foreground/50">
												{step.description}
											</p>
										</div>
									</div>
									{i < STEPS.length - 1 && (
										<div
											className={cn(
												"ml-3 my-2 h-4 w-px",
												done
													? "bg-primary-foreground/30"
													: "bg-primary-foreground/12",
											)}
										/>
									)}
								</div>
							);
						})}
					</nav>
				</div>

				<div className="space-y-3">
					<p className="text-xs text-primary-foreground/35 leading-relaxed">
						Share your knowledge with thousands of learners across Nepal.
					</p>
					<Button
						variant="ghost"
						size="sm"
						onClick={handleSignOut}
						className="w-full justify-start text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
					>
						<LogOutIcon className="size-4" />
						Sign out
					</Button>
				</div>
			</aside>

			{/* ── Right form panel ── */}
			<main className="flex flex-1 flex-col items-center justify-center min-h-dvh px-6 py-10 sm:px-10">
				<div className="w-full max-w-lg">
					{/* Mobile header */}
					<div className="mb-8 flex items-center justify-between md:hidden">
						<BrandLogo />
						<Button variant="ghost" size="sm" onClick={handleSignOut}>
							<LogOutIcon className="size-4" />
							Sign out
						</Button>
					</div>

					{/* Mobile progress */}
					<div className="mb-6 flex gap-1 md:hidden">
						{STEPS.map((_, i) => (
							<div
								key={i}
								className={cn(
									"h-1 flex-1 rounded-full transition-all",
									i < currentStep
										? "bg-primary"
										: i === currentStep
											? "bg-primary/50"
											: "bg-muted",
								)}
							/>
						))}
					</div>

					{isRejected && profile?.rejectionReason && (
						<Alert variant="destructive" className="mb-6">
							<AlertTitle>Application rejected</AlertTitle>
							<AlertDescription>{profile.rejectionReason}</AlertDescription>
						</Alert>
					)}

					<div className="mb-8">
						<p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
							Step {currentStep + 1} of {STEPS.length}
						</p>
						<h1 className="text-2xl font-semibold tracking-tight">
							{STEP_HEADINGS[currentStep].title}
						</h1>
						<p className="mt-1.5 text-sm text-muted-foreground">
							{STEP_HEADINGS[currentStep].description}
						</p>
					</div>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
					>
						{/* ── Step 0: Profile ── */}
						{currentStep === 0 && (
							<FieldGroup>
								<form.AppField name="profileImage">
									{(field) => {
										const hasError = !!stepErrors.profileImage;
										return (
											<Field data-invalid={hasError}>
												<FieldLabel>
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
														errors={[{ message: stepErrors.profileImage }]}
													/>
												)}
											</Field>
										);
									}}
								</form.AppField>

								<form.AppField name="phoneNumber">
									{(field) => {
										const hasError = !!stepErrors.phoneNumber;
										return (
											<Field data-invalid={hasError}>
												<FieldLabel htmlFor={field.name}>
													Phone number{" "}
													<span className="text-destructive">*</span>
												</FieldLabel>
												<div className="relative">
													<PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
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
														className="pl-9"
													/>
												</div>
												<FieldDescription>
													10-digit Nepali mobile number
												</FieldDescription>
												{hasError && (
													<FieldError
														errors={[{ message: stepErrors.phoneNumber }]}
													/>
												)}
											</Field>
										);
									}}
								</form.AppField>
							</FieldGroup>
						)}

						{/* ── Step 1: Bio ── */}
						{currentStep === 1 && (
							<FieldGroup>
								<form.AppField name="bio">
									{(field) => {
										const hasError = !!stepErrors.bio;
										const charCount = stripHtml(field.state.value).length;
										return (
											<Field data-invalid={hasError}>
												<div className="flex items-center justify-between">
													<FieldLabel>
														Bio <span className="text-destructive">*</span>
													</FieldLabel>
													<span
														className={cn(
															"text-xs tabular-nums",
															charCount < 10
																? "text-destructive"
																: "text-muted-foreground",
														)}
													>
														{charCount} chars
													</span>
												</div>
												<RichTextEditor
													value={field.state.value}
													onChange={(v) => {
														field.handleChange(v);
														clearFieldError("bio");
													}}
													onBlur={field.handleBlur}
												/>
												<FieldDescription>
													Minimum 10 characters. A strong bio builds student
													trust.
												</FieldDescription>
												{hasError && (
													<FieldError errors={[{ message: stepErrors.bio }]} />
												)}
											</Field>
										);
									}}
								</form.AppField>
							</FieldGroup>
						)}

						{/* ── Step 2: Credentials ── */}
						{currentStep === 2 && (
							<FieldGroup>
								<div className="grid grid-cols-2 gap-4">
									<form.AppField name="yearsOfExperience">
										{(field) => (
											<field.NumberField label="Years of experience" min={0} />
										)}
									</form.AppField>

									<form.AppField name="expertiseAreas">
										{(field) => (
											<field.TextField
												label="Expertise areas"
												placeholder="Web Dev, Design"
												description="Comma-separated"
											/>
										)}
									</form.AppField>
								</div>

								{/* Qualification entries */}
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<FieldLabel>Credentials</FieldLabel>
										{!showQualForm && (
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => setShowQualForm(true)}
											>
												<PlusIcon className="size-3.5" />
												Add
											</Button>
										)}
									</div>

									{qualEntries.length > 0 && (
										<div className="space-y-2">
											{qualEntries.map((entry) => {
												const def = CATEGORY_MAP[entry.category];
												const Icon = def.icon;
												return (
													<div
														key={entry.id}
														className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3"
													>
														<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
															<Icon className="size-3.5 text-primary" />
														</div>
														<div className="flex-1 min-w-0">
															<p className="text-sm font-medium leading-snug">
																{qualLabel(entry)}
															</p>
															<p className="text-xs text-muted-foreground mt-0.5 capitalize">
																{def.label}
															</p>
														</div>
														<Button
															type="button"
															variant="ghost"
															size="icon-xs"
															onClick={() => removeQual(entry.id)}
															className="shrink-0 text-muted-foreground hover:text-destructive"
														>
															<XIcon className="size-3.5" />
														</Button>
													</div>
												);
											})}
										</div>
									)}

									{showQualForm && (
										<div className="rounded-xl border bg-card p-4 space-y-3">
											{/* Category selector */}
											<div className="flex gap-1.5 flex-wrap">
												{QUAL_CATEGORIES.map(({ value, label, icon: Icon }) => (
													<button
														key={value}
														type="button"
														onClick={() => {
															setDraftCategory(value);
															setDraftFields({});
														}}
														className={cn(
															"inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
															draftCategory === value
																? "bg-primary text-primary-foreground border-primary"
																: "hover:bg-muted",
														)}
													>
														<Icon className="size-3" />
														{label}
													</button>
												))}
											</div>

											{/* Dynamic fields */}
											<div className="grid gap-3">
												{currentCategoryDef.fields.map((f) => (
													<Field key={f.key}>
														<FieldLabel htmlFor={`qual-${f.key}`}>
															{f.label}
														</FieldLabel>
														<Input
															id={`qual-${f.key}`}
															value={draftFields[f.key] ?? ""}
															onChange={(e) =>
																setDraftFields((prev) => ({
																	...prev,
																	[f.key]: e.target.value,
																}))
															}
															placeholder={f.placeholder}
														/>
													</Field>
												))}
											</div>

											<div className="flex gap-2 justify-end pt-1">
												<Button
													type="button"
													variant="ghost"
													size="sm"
													onClick={() => {
														setShowQualForm(false);
														setDraftFields({});
													}}
												>
													Cancel
												</Button>
												<Button type="button" size="sm" onClick={commitQual}>
													Add entry
												</Button>
											</div>
										</div>
									)}

									{qualEntries.length === 0 && !showQualForm && (
										<p className="text-xs text-muted-foreground">
											No credentials added yet. Optional.
										</p>
									)}
								</div>
							</FieldGroup>
						)}

						{/* ── Step 3: Social & Links ── */}
						{currentStep === 3 && (
							<FieldGroup>
								{/* Existing entries */}
								{socialEntries.length > 0 && (
									<div className="space-y-2">
										{socialEntries.map((entry) => (
											<div
												key={entry.id}
												className="flex items-center gap-2 rounded-lg border bg-muted/30 p-2.5"
											>
												<GlobeIcon className="size-3.5 shrink-0 text-muted-foreground" />
												<span className="text-xs font-medium w-24 shrink-0 truncate">
													{entry.key}
												</span>
												<span className="text-xs text-muted-foreground flex-1 truncate">
													{entry.value}
												</span>
												<Button
													type="button"
													variant="ghost"
													size="icon-xs"
													onClick={() => removeSocial(entry.id)}
													className="shrink-0 text-muted-foreground hover:text-destructive"
												>
													<XIcon className="size-3.5" />
												</Button>
											</div>
										))}
									</div>
								)}

								{/* Add row */}
								<div className="space-y-2">
									<FieldLabel>Add link</FieldLabel>
									<div className="flex gap-2">
										<Input
											value={draftSocialKey}
											onChange={(e) => setDraftSocialKey(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === "Enter") {
													e.preventDefault();
													commitSocial();
												}
											}}
											placeholder="Platform (e.g. LinkedIn)"
											className="w-36 shrink-0"
										/>
										<Input
											value={draftSocialValue}
											onChange={(e) => setDraftSocialValue(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === "Enter") {
													e.preventDefault();
													commitSocial();
												}
											}}
											placeholder="URL or handle"
										/>
										<Button
											type="button"
											variant="outline"
											onClick={commitSocial}
											className="shrink-0"
										>
											<PlusIcon className="size-4" />
										</Button>
									</div>
									<FieldDescription>
										Press Enter or + after each entry. All optional.
									</FieldDescription>
								</div>
							</FieldGroup>
						)}

						{/* ── Step 4: Documents ── */}
						{currentStep === 4 && (
							<FieldGroup>
								<button
									type="button"
									onDragOver={(e) => e.preventDefault()}
									onDrop={(e) => {
										e.preventDefault();
										addFiles(e.dataTransfer.files);
									}}
									onClick={() => fileInputRef.current?.click()}
									className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/20 p-10 text-center transition-colors hover:border-primary/40 hover:bg-muted/20"
								>
									<div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
										<UploadIcon className="size-5 text-muted-foreground" />
									</div>
									<div>
										<p className="text-sm font-medium">
											Drag & drop files here
										</p>
										<p className="mt-0.5 text-xs text-muted-foreground">
											PDF, DOC, DOCX, JPG, PNG
										</p>
									</div>
									<input
										ref={fileInputRef}
										type="file"
										multiple
										accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
										className="hidden"
										onChange={(e) => {
											addFiles(e.target.files);
											e.target.value = "";
										}}
									/>
								</button>

								{hasDocuments ? (
									<AttachmentGroup className="flex-col">
										{documents?.map((doc) => (
											<Attachment key={doc.id} state="done" className="w-full">
												<AttachmentMedia>
													<FileTextIcon />
												</AttachmentMedia>
												<AttachmentContent>
													<AttachmentTitle>{doc.name}</AttachmentTitle>
												</AttachmentContent>
												<AttachmentActions>
													<AttachmentAction
														type="button"
														onClick={() => deleteMutation.mutate(doc.id)}
														disabled={deleteMutation.isPending}
														aria-label="Delete"
													>
														<Trash2Icon className="text-destructive" />
													</AttachmentAction>
												</AttachmentActions>
											</Attachment>
										))}
										{pendingFiles.map((pending) => (
											<Attachment
												key={pending.id}
												state="idle"
												className="w-full"
											>
												<AttachmentMedia>
													<FileTextIcon />
												</AttachmentMedia>
												<AttachmentContent>
													<DocTitleInput
														value={pending.label}
														onChange={(v) => relabelFile(pending.id, v)}
														className="h-6 border-0 shadow-none text-sm font-medium"
													/>
													<AttachmentDescription>
														{pending.file.name}
													</AttachmentDescription>
												</AttachmentContent>
												<AttachmentActions>
													<AttachmentAction
														type="button"
														onClick={() => removeFile(pending.id)}
														aria-label="Remove"
													>
														<XIcon className="text-destructive" />
													</AttachmentAction>
												</AttachmentActions>
											</Attachment>
										))}
									</AttachmentGroup>
								) : (
									<Empty className="border border-dashed rounded-xl py-8">
										<EmptyHeader>
											<EmptyMedia variant="icon">
												<FileTextIcon />
											</EmptyMedia>
											<EmptyTitle>No documents added</EmptyTitle>
											<EmptyDescription>
												Documents help verify your credentials. Optional.
											</EmptyDescription>
										</EmptyHeader>
									</Empty>
								)}
							</FieldGroup>
						)}

						{/* ── Step 5: Review ── */}
						{currentStep === 5 && (
							<div className="space-y-5 rounded-xl border bg-card p-5">
								{/* Profile */}
								<div className="flex items-center gap-4">
									{fv.profileImage ? (
										<img
											src={fv.profileImage}
											alt="Profile"
											className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-border"
										/>
									) : (
										<div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted">
											<UserIcon className="size-6 text-muted-foreground" />
										</div>
									)}
									<div>
										<p className="font-medium text-sm">
											{fv.phoneNumber || "—"}
										</p>
										<p className="text-xs text-muted-foreground mt-0.5">
											{fv.profileImage
												? "Profile photo uploaded"
												: "No photo added"}
										</p>
									</div>
								</div>

								<Separator />

								{/* Bio */}
								<div className="space-y-1.5">
									<p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
										Bio
									</p>
									{fv.bio ? (
										<div
											className="prose prose-sm dark:prose-invert max-w-none text-sm line-clamp-5"
											// ponytail: tiptap output only — not external user HTML
											dangerouslySetInnerHTML={{ __html: fv.bio }}
										/>
									) : (
										<p className="text-sm text-muted-foreground">
											No bio added
										</p>
									)}
								</div>

								<Separator />

								{/* Credentials */}
								<div className="space-y-2">
									<p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
										Credentials
									</p>
									{fv.yearsOfExperience > 0 && (
										<p className="text-sm">
											{fv.yearsOfExperience} year
											{fv.yearsOfExperience !== 1 ? "s" : ""} of experience
										</p>
									)}
									{fv.expertiseAreas && (
										<p className="text-xs text-muted-foreground">
											{fv.expertiseAreas}
										</p>
									)}
									{qualEntries.length > 0 ? (
										<div className="space-y-1.5 pt-1">
											{qualEntries.map((entry) => {
												const def = CATEGORY_MAP[entry.category];
												const Icon = def.icon;
												return (
													<div
														key={entry.id}
														className="flex items-start gap-2 text-sm"
													>
														<Icon className="size-3.5 mt-0.5 shrink-0 text-muted-foreground" />
														<span className="text-xs text-muted-foreground w-20 shrink-0 capitalize">
															{def.label}
														</span>
														<span>{qualLabel(entry)}</span>
													</div>
												);
											})}
										</div>
									) : !fv.yearsOfExperience && !fv.expertiseAreas ? (
										<p className="text-sm text-muted-foreground">
											No credentials added
										</p>
									) : null}
								</div>

								<Separator />

								{/* Social */}
								<div className="space-y-2">
									<p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
										Social & Portfolio
									</p>
									{socialEntries.length > 0 ? (
										<div className="space-y-1.5">
											{socialEntries.map((e) => (
												<div
													key={e.id}
													className="flex items-start gap-3 text-sm"
												>
													<GlobeIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
													<span className="w-20 shrink-0 text-xs font-medium text-muted-foreground">
														{e.key}
													</span>
													<span className="min-w-0 break-all">{e.value}</span>
												</div>
											))}
										</div>
									) : (
										<p className="text-sm text-muted-foreground">
											No social links added
										</p>
									)}
								</div>

								<Separator />

								{/* Documents */}
								<div className="space-y-1.5">
									<p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
										Documents
									</p>
									{(documents?.length ?? 0) + pendingFiles.length === 0 ? (
										<p className="text-sm text-muted-foreground">
											No documents added
										</p>
									) : (
										<p className="text-sm">
											<span className="font-medium">
												{(documents?.length ?? 0) + pendingFiles.length}
											</span>{" "}
											document
											{(documents?.length ?? 0) + pendingFiles.length !== 1
												? "s"
												: ""}
											{pendingFiles.length > 0 && (
												<span className="text-muted-foreground">
													{" "}
													· {pendingFiles.length} pending upload
												</span>
											)}
										</p>
									)}
								</div>
							</div>
						)}

						{/* ── Navigation ── */}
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
									Continue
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
