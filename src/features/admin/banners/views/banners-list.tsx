import { useInfiniteQuery } from "@tanstack/react-query";
import { getBannersOptions, useCreateBanner } from "../../api/banners";
import { BannerItem } from "../components/banner-item";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { BannerForm } from "../components/banner-form";
import { useState, useMemo } from "react";
import { Spinner } from "#/components/ui/spinner";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";

export function BannersList() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [isPublished, setIsPublished] = useState<string>("all");

  const filters = useMemo(
    () => ({
      search: search || undefined,
      category: category || undefined,
      isPublished:
        isPublished === "all" ? undefined : isPublished === "published",
    }),
    [search, category, isPublished],
  );

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(getBannersOptions(filters));

  const createBanner = useCreateBanner(() => setIsCreateOpen(false));

  const banners = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <div className="space-y-6">
      <FeatureHeader
        title="Banners"
        description="Manage home page promotional banners"
      >
        <CreateDialog
          title="Create Banner"
          description="Add a new banner to the home page"
          isOpen={isCreateOpen}
          onOpenChange={setIsCreateOpen}
        >
          <BannerForm
            onSubmit={(values) => createBanner.mutationFn(values)}
            isPending={false}
          />
        </CreateDialog>
      </FeatureHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/20 p-4 rounded-lg border">
        <Input
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Input
          placeholder="Filter by category..."
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <Select value={isPublished} onValueChange={setIsPublished}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2">
            {banners.map((banner) => (
              <BannerItem key={banner.id} item={banner} />
            ))}
          </div>

          {banners.length === 0 && (
            <div className="text-center py-12 border rounded-lg border-dashed text-muted-foreground">
              No banners found matching your filters.
            </div>
          )}

          {hasNextPage && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? <Spinner className="mr-2" /> : null}
                Load More
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
