import { ImageUpload } from "#/components/common/image-upload";
import { LoadingState } from "#/components/common/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Separator } from "#/components/ui/separator";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import {
  type IInstructorProfile,
  useCreateProfile,
  useSubmitForReview,
  useUpdateProfile,
} from "#/features/instructor/onboarding/api";
import { axiosInstance } from "@/lib/api-client";
import { useForm } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as z from "zod";

export const Route = createFileRoute("/_protected/onboarding/")({
  component: InstructorOnboarding,
  staticData: {
    breadcrumb: "Onboarding",
  },
});

const statusColors: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
};

const documentSchema = z.object({
  name: z.string().min(1, "Document name is required"),
  url: z.url("Must be a valid URL"),
});

const formSchema = z.object({
  bio: z.string().min(10, "Bio must be at least 10 characters"),
  qualifications: z.string().optional(),
  expertiseAreas: z.string().optional(),
  yearsOfExperience: z.coerce.number().min(0).optional(),
  socialLinks: z.string().optional(),
  phoneNumber: z.string().optional(),
  profileImage: z.string().optional(),
  documents: z.array(documentSchema).optional(),
});

function VerificationStatusBadge({
  status,
}: {
  status: string | null | undefined;
}) {
  if (!status) return null;
  return (
    <Badge variant={statusColors[status] ?? "outline"} className="capitalize">
      {status}
    </Badge>
  );
}

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: IInstructorProfile | null | undefined;
  onSaved: () => void;
}) {
  const createProfile = useCreateProfile({ onSuccess: onSaved });
  const updateProfile = useUpdateProfile({ onSuccess: onSaved });
  const submitForReview = useSubmitForReview({ onSuccess: onSaved });

  // Local state for the dynamic documents list
  const [documents, setDocuments] = useState<{ name: string; url: string }[]>(
    () =>
      profile?.documents?.length ? profile.documents : [{ name: "", url: "" }],
  );

  const form = useForm({
    defaultValues: {
      bio: profile?.bio ?? "",
      qualifications: profile?.qualifications ?? "",
      expertiseAreas: profile?.expertiseAreas ?? "",
      yearsOfExperience: profile?.yearsOfExperience ?? undefined,
      socialLinks: profile?.socialLinks ?? "",
      phoneNumber: profile?.phoneNumber ?? "",
      profileImage: profile?.profileImage ?? "",
    },
    onSubmit: async ({ value }) => {
      const payload = { ...value, documents };
      const result = formSchema.safeParse(payload);
      if (!result.success) {
        toast.error(result.error.issues.map((e) => e.message).join(", "));
        return;
      }

      if (profile) {
        await updateProfile.mutateAsync(payload);
      } else {
        await createProfile.mutateAsync(
          payload as Parameters<typeof createProfile.mutateAsync>[0],
        );
      }
      toast.success(profile ? "Profile updated" : "Profile created");
    },
  });

  const isVerificationPending = profile?.verificationStatus === "pending";

  function addDocument() {
    setDocuments((prev) => [...prev, { name: "", url: "" }]);
  }

  function removeDocument(index: number) {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  }

  function updateDocument(index: number, key: "name" | "url", value: string) {
    setDocuments((prev) =>
      prev.map((doc, i) => (i === index ? { ...doc, [key]: value } : doc)),
    );
  }

  return (
    <form
      id="profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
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
                  folder="profiles"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="bio">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Professional Bio</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Tell us about yourself and your teaching experience"
                  rows={4}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="qualifications">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Qualifications</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="e.g., PhD in Computer Science, Microsoft Certified Educator"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="expertiseAreas">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Expertise Areas</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="e.g., Web Development, Machine Learning, Data Science"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="yearsOfExperience">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  Years of Experience
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="number"
                  min={0}
                  value={field.state.value ?? ""}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(
                      e.target.value ? Number(e.target.value) : undefined,
                    )
                  }
                  placeholder="5"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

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
                  placeholder="+977-98XXXXXXXX"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="socialLinks">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Social Links</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="LinkedIn, GitHub, personal website URLs"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        {/* Dynamic Documents Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <FieldLabel>Verification Documents</FieldLabel>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add links to your resume, certifications, or ID documents
                (Google Drive, Dropbox, etc.)
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addDocument}
            >
              + Add Document
            </Button>
          </div>

          {documents.map((doc, index) => (
            <div
              key={index.toString()}
              className="flex flex-col gap-4 rounded-md border p-4 bg-muted/20"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <FieldLabel className="text-xs">Document Name</FieldLabel>
                  <Input
                    placeholder="e.g. Resume, ID Card"
                    value={doc.name}
                    onChange={(e) =>
                      updateDocument(index, "name", e.target.value)
                    }
                    autoComplete="off"
                    className="mt-1"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="self-end text-destructive hover:text-destructive h-9"
                  onClick={() => removeDocument(index)}
                >
                  Remove
                </Button>
              </div>
              <div>
                <FieldLabel className="text-xs">File</FieldLabel>
                <div className="mt-1">
                  <ImageUpload
                    value={doc.url}
                    onChange={(url) => updateDocument(index, "url", url)}
                    onRemove={() => updateDocument(index, "url", "")}
                    folder="verification_documents"
                    accept=".pdf,image/*"
                    label="Upload Document"
                  />
                </div>
              </div>
            </div>
          ))}

          {documents.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4 border rounded-md border-dashed">
              No documents added. Click "Add Document" to attach verification
              materials.
            </p>
          )}
        </div>
      </FieldGroup>

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
      >
        {([isSubmitting, canSubmit]) => (
          <div className="mt-6 flex gap-3">
            <Button
              type="submit"
              form="profile-form"
              disabled={
                isSubmitting ||
                createProfile.isPending ||
                updateProfile.isPending ||
                !canSubmit
              }
            >
              {(isSubmitting ||
                createProfile.isPending ||
                updateProfile.isPending) && (
                <Spinner className="mr-2 h-4 w-4" />
              )}
              {profile ? "Save Changes" : "Create Profile"}
            </Button>

            {profile && !isVerificationPending && (
              <Button
                type="button"
                variant="outline"
                disabled={submitForReview.isPending}
                onClick={async () => {
                  await submitForReview.mutateAsync();
                  toast.success("Profile submitted for review");
                }}
              >
                {submitForReview.isPending ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Submitting...
                  </>
                ) : (
                  "Submit for Review"
                )}
              </Button>
            )}
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}

function InstructorOnboarding() {
  const [_saved, setSaved] = useState(false);
  const [profile, setProfile] = useState<IInstructorProfile | null | undefined>(
    undefined,
  );

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await axiosInstance.get<IInstructorProfile>(
          "/instructor/onboarding/profile",
        );
        setProfile(data);
      } catch {
        setProfile(null);
      }
    }
    fetchProfile();
  }, []);

  if (profile === undefined) {
    return <LoadingState />;
  }

  const isApproved = profile?.verificationStatus === "approved";
  const isRejected = profile?.verificationStatus === "rejected";

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Instructor Onboarding
        </h1>
        <p className="text-muted-foreground">
          Complete your profile to start publishing courses
        </p>
      </div>

      {profile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Verification Status
              <VerificationStatusBadge status={profile.verificationStatus} />
            </CardTitle>
            <CardDescription>
              {isApproved &&
                "Your profile is verified. You can now publish courses."}
              {profile.verificationStatus === "pending" &&
                "Your profile is under review by the admin team."}
              {isRejected && "Your profile was rejected. Update and resubmit."}
            </CardDescription>
          </CardHeader>
          {isRejected && profile.rejectionReason && (
            <CardContent>
              <div className="rounded-md bg-destructive/10 p-4">
                <p className="text-sm font-medium text-destructive">
                  Rejection Reason:
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.rejectionReason}
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            Fill in your professional details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} onSaved={() => setSaved((s) => !s)} />
        </CardContent>
      </Card>
    </div>
  );
}
