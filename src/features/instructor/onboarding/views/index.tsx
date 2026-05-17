import { ImageUpload } from "#/components/common/image-upload";
import { Stepper } from "#/components/common/stepper";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Spinner } from "#/components/ui/spinner";
import { Badge } from "#/components/ui/badge";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileTextIcon, Trash2Icon, CheckCircle2Icon, UploadIcon } from "lucide-react";

import {
  useGetProfile,
  useCreateProfile,
  useResubmitProfile,
} from "../api";
import { instructorOnboardingFormSchema } from "../schema";
import { uploadDocument, deleteDocument, instructorDocumentsKeys, getDocumentsOptions } from "#/features/instructor/documents/api";
import { useQuery } from "@tanstack/react-query";

const STEPS = [
  { title: "Basic Info", description: "Your personal details" },
  { title: "Documents", description: "Upload qualifications" },
];

function AwaitingReviewCard() {
  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="flex items-center justify-center size-16 rounded-full bg-green-100">
            <CheckCircle2Icon className="size-8 text-green-600" />
          </div>
        </div>
        <CardTitle>Profile Submitted</CardTitle>
        <CardDescription>
          Your instructor profile is under review. We&apos;ll notify you once it&apos;s approved.
        </CardDescription>
        <div className="flex justify-center pt-2">
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-300">
            Pending Review
          </Badge>
        </div>
      </CardHeader>
    </Card>
  );
}

const InstructorOnboardingView = () => {
  const navigate = useNavigate();
  const { data: profile, isLoading } = useGetProfile();
  const [step, setStep] = useState(0);
  const queryClient = useQueryClient();
  const { data: documents } = useQuery(getDocumentsOptions());

  const isRejected = profile?.verificationStatus === "rejected";

  // Redirect approved users
  useEffect(() => {
    if (profile?.verificationStatus === "approved") {
      navigate({ to: "/instructor" });
    }
  }, [profile, navigate]);

  // ── Upload mutation ─────────────────────────────────────────────
  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
      toast.success("Document uploaded");
    },
    onError: () => toast.error("Failed to upload document"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return deleteDocument(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
      toast.success("Document deleted");
    },
  });

  // ── Form ────────────────────────────────────────────────────────
  const form = useForm({
    defaultValues: {
      phoneNumber: isRejected ? profile?.phoneNumber ?? "" : "",
      profileImage: isRejected ? profile?.profileImage ?? "" : "",
    },
    validators: {
      onSubmit: instructorOnboardingFormSchema,
    },
    onSubmit: async ({ value }) => {
      if (isRejected) {
        resubmitMutation.mutate(value);
      } else {
        onboardingMutation.mutate(value);
      }
    },
  });

  const onboardingMutation = useCreateProfile({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor", "onboarding", "profile"] });
    },
  });

  const resubmitMutation = useResubmitProfile({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor", "onboarding", "profile"] });
    },
  });

  const isPending = onboardingMutation.isPending || resubmitMutation.isPending;

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (uploadMutation.isPending) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadMutation.mutate({ file, name: file.name });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (uploadMutation.isPending) return;
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate({ file, name: file.name });
    }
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
    return (
      <div className="flex items-center justify-center h-screen">
        <AwaitingReviewCard />
      </div>
    );
  }

  // ── Approved (redirect handled in useEffect) ──────────────────
  if (profile?.verificationStatus === "approved") {
    return null;
  }

  // ── No profile / error / rejected → show form ─────────────────
  return (
    <Card className="w-full sm:max-w-lg">
      <CardHeader>
        {isRejected && profile?.rejectionReason && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            <p className="font-medium">Your profile was rejected</p>
            <p className="mt-1">{profile.rejectionReason}</p>
          </div>
        )}
        <CardTitle>Complete your profile</CardTitle>
        <CardDescription>
          Once submitted, your profile will be sent for review.
        </CardDescription>
        <div className="pt-4">
          <Stepper steps={STEPS} currentStep={step} />
        </div>
      </CardHeader>
      <CardContent>
        {step === 0 && (
          <form
            id="instructor-onboarding-form"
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
          </form>
        )}

        {step === 1 && (
          <div className="space-y-4">
            {/* Drag & drop zone */}
            <div
              onDragOver={(e) => {
                if (!uploadMutation.isPending) e.preventDefault();
              }}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center gap-2 p-6 rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-muted-foreground/50 transition-colors cursor-pointer ${uploadMutation.isPending ? "pointer-events-none opacity-60" : ""}`}
              onClick={() => {
                if (uploadMutation.isPending) return;
                const input = document.getElementById("doc-upload-input") as HTMLInputElement;
                input?.click();
              }}
            >
              <UploadIcon className="size-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drag files here or click to upload
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, DOC, DOCX, JPG, PNG
              </p>
              {uploadMutation.isPending && <Spinner className="size-4" />}
              <Input
                id="doc-upload-input"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>

            {/* Document list */}
            <div className="space-y-2">
              {(!documents || documents.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No documents uploaded yet
                </p>
              )}
              {documents?.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-2">
                    <FileTextIcon className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(doc.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2Icon className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex justify-between w-full">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button
              type="submit"
              form="instructor-onboarding-form"
              disabled={isPending}
            >
              {isPending && <Spinner />}
              {isRejected ? "Resubmit for Review" : "Submit for Review"}
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default InstructorOnboardingView;
