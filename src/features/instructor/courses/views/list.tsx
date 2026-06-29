"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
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
import { Spinner } from "#/components/ui/spinner";
import { CourseList } from "#/features/shared/courses/components/course-list";
import { useDeleteCourse } from "#/features/instructor/courses/mutations";
import { getCoursesOptions } from "#/features/instructor/courses/queries";

export function CoursesView() {
  const navigate = useNavigate();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(getCoursesOptions());
  const deleteMutation = useDeleteCourse();
  const courses = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Courses</CardTitle>
        <CardDescription>Manage your courses</CardDescription>
        <CardAction>
          <Button
            onClick={() => navigate({ to: "/instructor/courses/create" })}
          >
            <PlusIcon />
            Create
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <CourseList
          courses={courses}
          isLoading={isLoading}
          editRoute="/instructor/courses/$courseId/edit"
          deleteMutation={deleteMutation}
          emptyDescription="Create your first course to get started."
          emptyAction={
            <Button
              onClick={() => navigate({ to: "/instructor/courses/create" })}
            >
              <PlusIcon />
              Create Course
            </Button>
          }
        />
      </CardContent>
      {hasNextPage && (
        <CardFooter>
          <div className="flex w-full justify-center">
            <Button
              variant="outline"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? (
                <>
                  <Spinner />
                  Loading...
                </>
              ) : (
                "Load More"
              )}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
