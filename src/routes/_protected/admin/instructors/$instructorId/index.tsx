import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileTextIcon, DownloadIcon } from "lucide-react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { getAdminInstructorProfileOptions } from "#/features/admin/instructors/api";

export const Route = createFileRoute(
  "/_protected/admin/instructors/$instructorId/",
)({
  component: AdminInstructorDetailPage,
});

const statusBadge = (
  status: string,
): { label: string; className: string } => {
  switch (status) {
    case "approved":
      return {
        label: "Approved",
        className:
          "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      };
    case "rejected":
      return {
        label: "Rejected",
        className:
          "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      };
    default:
      return {
        label: "Pending",
        className:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      };
  }
};

function InstructorInfoTab({
  profile,
}: {
  profile: NonNullable<ReturnType<typeof useQuery>["data"]>;
}) {
  const badge = statusBadge(profile.verificationStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {profile.profileImage ? (
          <img
            src={profile.profileImage}
            alt={profile.user.name}
            className="size-20 rounded-full object-cover border"
          />
        ) : (
          <div className="size-20 rounded-full bg-muted flex items-center justify-center">
            <span className="text-2xl font-bold text-muted-foreground">
              {profile.user.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold">{profile.user.name}</h3>
          <p className="text-sm text-muted-foreground">{profile.user.email}</p>
          <div className="mt-1">
            <Badge className={badge.className}>{badge.label}</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Phone</span>
          <p className="font-medium">{profile.phoneNumber || "-"}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Joined</span>
          <p className="font-medium">
            {new Date(profile.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {profile.rejectionReason && (
        <div>
          <span className="text-sm text-muted-foreground">
            Rejection Reason
          </span>
          <p className="mt-1 text-sm p-3 rounded bg-destructive/10 text-destructive">
            {profile.rejectionReason}
          </p>
        </div>
      )}
    </div>
  );
}

function InstructorDocumentsTab({
  profile,
}: {
  profile: NonNullable<ReturnType<typeof useQuery>["data"]>;
}) {
  const docs = profile.documents || [];

  if (docs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">
        No documents uploaded
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {docs.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center justify-between p-3 rounded-lg border"
        >
          <div className="flex items-center gap-2">
            <FileTextIcon className="size-4 text-muted-foreground" />
            <div>
              <span className="text-sm font-medium">{doc.name}</span>
              <p className="text-xs text-muted-foreground">{doc.type}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" asChild>
            <a
              href={doc.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DownloadIcon className="size-3.5 mr-1" />
              Download
            </a>
          </Button>
        </div>
      ))}
    </div>
  );
}

function AdminInstructorDetailPage() {
  const { instructorId } = Route.useParams();
  const { data: profile, isLoading } = useQuery(
    getAdminInstructorProfileOptions(Number(instructorId)),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Instructor not found
      </div>
    );
  }

  return (
    <div className="py-4">
      <Card>
        <CardHeader>
          <CardTitle>Instructor Details</CardTitle>
          <CardDescription>
            View instructor information and documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="info">
            <TabsList>
              <TabsTrigger value="info">Instructor Information</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="info" className="pt-4">
              <InstructorInfoTab profile={profile} />
            </TabsContent>
            <TabsContent value="documents" className="pt-4">
              <InstructorDocumentsTab profile={profile} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
