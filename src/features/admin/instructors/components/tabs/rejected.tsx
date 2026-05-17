import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { LoadingState } from "#/components/common/loading-state";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  getAdminOnboardingProfilesOptions,
  useReviewProfile,
  type IAdminInstructorProfile,
} from "../../api";

function InstructorItem({ item }: { item: IAdminInstructorProfile }) {
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);

  const reviewProfile = useReviewProfile({
    onSuccess: () => {
      setIsApproveDialogOpen(false);
    },
  });

  return (
    <>
      <Item variant="muted" size="default">
        <ItemMedia variant="image">
          <img src={item.profileImage} alt={item.user.name} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="line-clamp-1">{item.user.name}</ItemTitle>
          <ItemDescription className="line-clamp-1">
            {item.user.email} <span className="mx-1">|</span> {item.phoneNumber}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" onClick={() => setIsApproveDialogOpen(true)}>
            Approve
          </Button>
        </ItemActions>
      </Item>

      {isApproveDialogOpen && (
        <DeleteDialog
          isOpen={isApproveDialogOpen}
          onOpenChange={setIsApproveDialogOpen}
          isPending={reviewProfile.isPending}
          onConfirm={() =>
            reviewProfile.mutate({
              id: item.id,
              payload: {
                action: "approve",
              },
            })
          }
        />
      )}
    </>
  );
}
const InstructorRejectedRequestsTab = () => {
  const { data, isLoading } = useQuery(
    getAdminOnboardingProfilesOptions({
      status: "rejected",
    }),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rejected Requests</CardTitle>
        <CardDescription></CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="space-y-4">
            {data?.data?.map((profile) => (
              <InstructorItem key={profile.id} item={profile} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InstructorRejectedRequestsTab;
