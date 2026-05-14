"use client";

import { LoadingState } from "#/components/common/loading-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { getCourseWishlistsOptions } from "#/features/common/api";
import type { IWishlist } from "#/features/common/types";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon } from "lucide-react";

function CourseWishlistItem({ item }: { item: IWishlist }) {
  return (
    <Item variant="muted">
      <ItemMedia variant="icon">
        <GripVerticalIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{item.student?.name}</ItemTitle>
        <ItemDescription>{item.student?.email}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

export function CourseWishlistsTab({
  courseId,
}: {
  courseId: string;
  isAdmin?: boolean;
}) {
  const { data, isLoading } = useQuery(getCourseWishlistsOptions(courseId));

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Course Wishlists</CardTitle>
          <CardDescription>Manage wishlists</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {data?.data.map((item) => (
                <CourseWishlistItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
