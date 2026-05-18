import { CreateDialogV2 } from "#/components/common/dialog/create-dialog";
import { LoadingState } from "#/components/common/loading-state";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { useInfiniteQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { getBannersOptions } from "../../api/banners";
import { BannerForm } from "../components/form";
import { BannerItem } from "../components/item";

export function BannersList() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(getBannersOptions());

  const banners = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <>
      <div className="py-4">
        <Card>
          <CardHeader>
            <CardTitle>Banners</CardTitle>
            <CardDescription>
              Manage home page promotional banners
            </CardDescription>
            <CardAction>
              <Button onClick={() => setIsCreateOpen(true)}>
                <PlusIcon /> Create
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <LoadingState />
            ) : banners.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed text-muted-foreground">
                No banners found.
              </div>
            ) : (
              <ItemGroup>
                {banners.map((banner) => (
                  <BannerItem key={banner.id} item={banner} />
                ))}
              </ItemGroup>
            )}
          </CardContent>

          {hasNextPage && (
            <CardFooter>
              <div className="flex w-full justify-center">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? <Spinner className="mr-2" /> : null}
                  Load More
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

      {isCreateOpen && (
        <CreateDialogV2
          title="New Banner"
          description="Manage banners"
          isOpen={isCreateOpen}
          onOpenChange={setIsCreateOpen}
        >
          <BannerForm onSuccess={() => setIsCreateOpen(false)} />
        </CreateDialogV2>
      )}
    </>
  );
}
