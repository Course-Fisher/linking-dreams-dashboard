import { ImageUpload } from "#/components/common/image-upload";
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
import { Spinner } from "#/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileTextIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

import {
  useGetProfile,
  useUpdateProfile,
  useSubmitForReview,
} from "#/features/instructor/onboarding/api";
import {
  getDocumentsOptions,
  uploadDocument,
  instructorDocumentsKeys,
} from "#/features/instructor/documents/api";

export const Route = createFileRoute("/_protected/instructor/profile/")({
  component: InstructorProfilePage,
  staticData: {
    breadcrumb: "Profile",
  },
});

function BasicInfoTab() {
  const { data: profile, isLoading } = useGetProfile();
  const updateProfile = useUpdateProfile();
  const submitForReview = useSubmitForReview();

  const form = useForm({
    defaultValues: {
      phoneNumber: profile?.phoneNumber ?? "",
      profileImage: profile?.profileImage ?? "",
    },
    onSubmit: async ({ value }) => {
      updateProfile.mutate(value);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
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
                  <FieldLabel htmlFor={field.name}>Profile Image</FieldLabel>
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

        <div className="flex gap-2 mt-4">
          <Button type="submit" disabled={updateProfile.isPending}>
            {updateProfile.isPending && <Spinner />}
            Save Changes
          </Button>
          {profile?.verificationStatus === "pending" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => submitForReview.mutate()}
              disabled={submitForReview.isPending}
            >
              {submitForReview.isPending && <Spinner />}
              Submit for Review
            </Button>
          )}
        </div>
      </form>

      {profile?.verificationStatus && (
        <div className="text-sm text-muted-foreground">
          Status: <span className="font-medium capitalize">{profile.verificationStatus}</span>
          {profile.rejectionReason && (
            <p className="text-destructive mt-1">Reason: {profile.rejectionReason}</p>
          )}
        </div>
      )}
    </div>
  );
}

function DocumentsTab() {
  const queryClient = useQueryClient();
  const { data: documents, isLoading } = useQuery(getDocumentsOptions());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
      setSelectedFile(null);
      toast.success("Document uploaded");
    },
    onError: () => toast.error("Failed to upload document"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const { deleteDocument } = await import(
        "#/features/instructor/documents/api"
      );
      return deleteDocument(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instructorDocumentsKeys.all });
      toast.success("Document deleted");
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
        />
        <Button
          onClick={() => {
            if (!selectedFile) {
              toast.error("Select a file first");
              return;
            }
            uploadMutation.mutate({
              file: selectedFile,
              name: selectedFile.name,
            });
          }}
          disabled={uploadMutation.isPending || !selectedFile}
        >
          {uploadMutation.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <UploadIcon className="size-4" />
          )}
        </Button>
      </div>

      <div className="space-y-2">
        {(!documents || documents.length === 0) && (
          <p className="text-sm text-muted-foreground text-center py-8">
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
              <span className="text-xs text-muted-foreground">{doc.type}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" asChild>
                <a
                  href={doc.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download
                </a>
              </Button>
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
  );
}

function InstructorProfilePage() {
  return (
    <div className="py-4">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Manage your profile information and documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="basic-info">
            <TabsList>
              <TabsTrigger value="basic-info">Basic Information</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="basic-info" className="pt-4">
              <BasicInfoTab />
            </TabsContent>
            <TabsContent value="documents" className="pt-4">
              <DocumentsTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
