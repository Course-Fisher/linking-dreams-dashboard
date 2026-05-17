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
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

  const reviewProfile = useReviewProfile({
    onSuccess: () => {
      setIsRejectDialogOpen(false);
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
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setIsRejectDialogOpen(true)}
          >
            Reject
          </Button>
        </ItemActions>
      </Item>

      {isRejectDialogOpen && (
        <DeleteDialog
          isOpen={isRejectDialogOpen}
          onOpenChange={setIsRejectDialogOpen}
          isPending={reviewProfile.isPending}
          onConfirm={() =>
            reviewProfile.mutate({
              id: item.id,
              payload: {
                action: "reject",
              },
            })
          }
        />
      )}
    </>
  );
}

const InstructorApprovedRequestsTab = () => {
  const { data, isLoading } = useQuery(
    getAdminOnboardingProfilesOptions({
      status: "approved",
    }),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approved</CardTitle>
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

export default InstructorApprovedRequestsTab;
