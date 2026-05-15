import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { LoadingState } from "#/components/common/loading-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "#/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import {
  getAdminOnboardingProfilesOptions,
  useReviewProfile,
  type IAdminInstructorProfile,
} from "../api/onboarding";

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
};

function ReviewDialog({
  profile,
  onClose,
}: {
  profile: IAdminInstructorProfile;
  onClose: () => void;
}) {
  const [action, setAction] = useState<"approve" | "reject">("approve");
  const [reason, setReason] = useState("");
  const reviewProfile = useReviewProfile({ onSuccess: onClose });

  async function handleReview() {
    await reviewProfile.mutateAsync({
      id: profile.id,
      payload: { action, reason: action === "reject" ? reason : undefined },
    });
    toast.success(
      action === "approve"
        ? "Profile approved"
        : "Profile rejected",
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Review: {profile.userName}</CardTitle>
          <CardDescription>
            Current status:{" "}
            <Badge
              variant={
                statusColors[profile.verificationStatus] ?? "outline"
              }
              className="capitalize"
            >
              {profile.verificationStatus}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Decision
            </label>
            <Select
              value={action}
              onValueChange={(v) =>
                setAction(v as "approve" | "reject")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approve">Approve</SelectItem>
                <SelectItem value="reject">Reject</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {action === "reject" && (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Reason for rejection
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide feedback to the instructor..."
                rows={3}
              />
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleReview}
              disabled={reviewProfile.isPending}
              variant={action === "approve" ? "default" : "destructive"}
            >
              {reviewProfile.isPending
                ? "Processing..."
                : action === "approve"
                  ? "Approve"
                  : "Reject"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function OnboardingTab() {
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [reviewingProfile, setReviewingProfile] = useState<IAdminInstructorProfile | null>(null);

  const { data, isLoading } = useQuery(
    getAdminOnboardingProfilesOptions({
      status: statusFilter || undefined,
    }),
  );

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!data?.data?.length ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No profiles found
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {data.data.map((profile) => (
            <Card key={profile.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {profile.userName}
                    </CardTitle>
                    <CardDescription>
                      {profile.userEmail}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={statusColors[profile.verificationStatus] ?? "outline"}
                    className="capitalize"
                  >
                    {profile.verificationStatus}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {profile.bio && (
                  <p className="mb-4 text-sm text-muted-foreground line-clamp-3">
                    {profile.bio}
                  </p>
                )}
                {profile.qualifications && (
                  <p className="text-sm">
                    <span className="font-medium">Qualifications:</span>{" "}
                    {profile.qualifications}
                  </p>
                )}
                {profile.expertiseAreas && (
                  <p className="text-sm">
                    <span className="font-medium">Expertise:</span>{" "}
                    {profile.expertiseAreas}
                  </p>
                )}
                {profile.yearsOfExperience != null && (
                  <p className="text-sm">
                    <span className="font-medium">Experience:</span>{" "}
                    {profile.yearsOfExperience} years
                  </p>
                )}
                {profile.socialLinks && (
                  <p className="text-sm">
                    <span className="font-medium">Links:</span>{" "}
                    {profile.socialLinks}
                  </p>
                )}
                {profile.documents?.length > 0 && (
                  <div className="text-sm">
                    <span className="font-medium">Verification Documents:</span>
                    <ul className="mt-1 space-y-1">
                      {profile.documents.map((doc, i) => (
                        <li key={i}>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:underline"
                          >
                            {doc.name || `Document ${i + 1}`}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
              {profile.verificationStatus === "pending" && (
                <div className="px-6 pb-4">
                  <Button onClick={() => setReviewingProfile(profile)}>
                    Review
                  </Button>
                </div>
              )}
              {profile.verificationStatus === "rejected" && profile.rejectionReason && (
                <div className="px-6 pb-4">
                  <div className="rounded-md bg-destructive/10 p-3">
                    <p className="text-sm font-medium text-destructive">
                      Rejection Reason:
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {profile.rejectionReason}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {reviewingProfile && (
        <ReviewDialog
          profile={reviewingProfile}
          onClose={() => setReviewingProfile(null)}
        />
      )}
    </div>
  );
}

const AdminInstructorsView = () => {
  return (
    <Tabs defaultValue="instructors">
      <TabsList>
        <TabsTrigger value="instructors">All Instructors</TabsTrigger>
        <TabsTrigger value="onboarding">Onboarding Requests</TabsTrigger>
      </TabsList>
      <TabsContent value="instructors" className="mt-4">
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Instructor management coming soon
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="onboarding" className="mt-4">
        <OnboardingTab />
      </TabsContent>
    </Tabs>
  );
};

export default AdminInstructorsView;
