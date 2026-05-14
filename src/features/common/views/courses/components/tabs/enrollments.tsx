"use client";

import { LoadingState } from "#/components/common/loading-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { getCourseEnrollmentsOptions } from "#/features/common/api";
import type { IEnrollment } from "#/features/common/types";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon } from "lucide-react";

function CourseEnrollmentItem({ item }: { item: IEnrollment }) {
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

export function CourseEnrollmentsTab({
  courseId,
}: {
  courseId: string;
  isAdmin?: boolean;
}) {
  const { data, isLoading } = useQuery(getCourseEnrollmentsOptions(courseId));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Enrollments</CardTitle>
        <CardDescription>Manage enrollments</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {data?.data.map((item) => (
              <CourseEnrollmentItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
