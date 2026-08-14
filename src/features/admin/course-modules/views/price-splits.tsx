"use client";

import { useQuery } from "@tanstack/react-query";
import { EyeIcon } from "lucide-react";
import { useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { ModuleBundleBoard } from "#/features/admin/course-modules/components/module-bundle-board";
import { toMinor } from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitBar } from "#/features/admin/course-modules/components/price-split/price-split-bar";
import { PriceSplitDonut } from "#/features/admin/course-modules/components/price-split/price-split-donut";
import { getCourseOptions } from "#/features/admin/courses/queries";
import {
  getCourseModulesOptions,
  getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function PriceSplitsPage({ courseId }: { courseId: string }) {
  const [isSettlementOpen, setIsSettlementOpen] = useState(false);
  const courseQuery = useQuery(getCourseOptions(courseId));
  const modulesQuery = useQuery(getCourseModulesOptions(courseId));
  const modules = modulesQuery.data?.data ?? [];
  const bundlesQuery = useQuery({
    ...getModuleBundlesOptions(courseId),
    enabled: modules.length > 1,
  });

  const isLoading =
    courseQuery.isLoading ||
    modulesQuery.isLoading ||
    (modules.length > 1 && bundlesQuery.isLoading);
  const isError =
    courseQuery.isError || modulesQuery.isError || bundlesQuery.isError;

  if (!isLoading && !isError && (!courseQuery.data || modules.length === 0)) {
    return (
      <EmptyState
        art={<SessionsEmptyArt />}
        title="Schedule live classes first, price settlements divide their price once they exist."
      />
    );
  }

  const course = courseQuery.data;
  const effectiveCoursePrice =
    course &&
    course.discountedPrice != null &&
    Number(course.discountedPrice) < Number(course.price)
      ? Number(course.discountedPrice)
      : Number(course?.price ?? 0);
  const targetMinor = course ? toMinor(effectiveCoursePrice) : 0;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-4">
      <ListCard
        title="Price-split bundles"
        description="Drag live classes into a group to bundle them for a single price; whatever's left over stays its own purchase."
        action={
          !isLoading &&
          !isError && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSettlementOpen(true)}
            >
              <EyeIcon />
              View
            </Button>
          )
        }
        isLoading={isLoading}
        isError={isError}
        loading={
          <LoadingState
            art={<SessionsEmptyArt />}
            text="Loading price splits…"
          />
        }
        error={
          <ErrorState
            text="Couldn't load price splits."
            reset={() => {
              courseQuery.refetch();
              modulesQuery.refetch();
              bundlesQuery.refetch();
            }}
          />
        }
        contentClassName="gap-6"
      >
        {course && (
          <>
            <ModuleBundleBoard
              courseId={courseId}
              modules={modules}
              bundles={bundlesQuery.data ?? []}
              coursePrice={effectiveCoursePrice}
            />
            <PriceSplitBar
              segments={modules.map((module) => ({
                id: module.id,
                label: module.title,
                minor: toMinor(module.price),
                isOffer: module.type === "offer",
              }))}
              targetMinor={targetMinor}
            />
          </>
        )}
      </ListCard>

      <ViewDialog
        title="Price settlement"
        description="How the course price currently divides across its live classes."
        open={isSettlementOpen}
        onOpenChange={setIsSettlementOpen}
      >
        <PriceSplitDonut
          segments={modules.map((module) => ({
            id: module.id,
            label: module.title,
            minor: toMinor(module.price),
            isOffer: module.type === "offer",
          }))}
          targetMinor={targetMinor}
        />
      </ViewDialog>
    </div>
  );
}
