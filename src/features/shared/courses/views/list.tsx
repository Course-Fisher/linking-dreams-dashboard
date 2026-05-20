"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { EditIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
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
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import {
  getCoursesOptions,
  useDeleteCourse,
} from "#/features/shared/courses/api";
import type { ICourse } from "../types/course";

function CourseItem({ item, isAdmin }: { item: ICourse; isAdmin?: boolean }) {
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const deleteMutation = useDeleteCourse(() => setIsDeleteOpen(false));

  const editUrl = isAdmin
    ? "/admin/courses/$courseId/edit"
    : "/instructor/courses/$courseId/edit";

  return (
    <>
      <Item variant={item.isPublished ? "primary" : "muted"}>
        <ItemMedia variant="image">
          <img src={item.thumbnail || "/logo192.png"} alt={item.title} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Link
              to={
                isAdmin
                  ? "/admin/courses/$courseId"
                  : "/instructor/courses/$courseId"
              }
              params={{ courseId: item.id }}
            >
              {item.title}
            </Link>
          </ItemTitle>
          <ItemDescription>{item.description}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              navigate({ to: editUrl, params: { courseId: item.id } })
            }
          >
            <EditIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsDeleteOpen(true)}
          >
            <TrashIcon />
          </Button>
        </ItemActions>
      </Item>

      {isDeleteOpen && (
        <DeleteDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(item.id)}
        />
      )}
    </>
  );
}

const CoursesView = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const navigate = useNavigate();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(getCoursesOptions());

  const courses = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Management</CardTitle>
        <CardDescription>Manage your courses</CardDescription>
        <CardAction>
          {!isAdmin && (
            <Button
              onClick={() => navigate({ to: "/instructor/courses/create" })}
            >
              <PlusIcon />
              Create
            </Button>
          )}
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <Spinner className="size-8" />
          </div>
        ) : courses.length === 0 ? (
          <Empty>
            <EmptyTitle>No courses yet</EmptyTitle>
            <EmptyDescription>
              {isAdmin
                ? "Courses will appear here once instructors create them."
                : "Create your first course to get started."}
            </EmptyDescription>
          </Empty>
        ) : (
          <ItemGroup>
            {courses.map((course) => (
              <CourseItem key={course.id} item={course} isAdmin={isAdmin} />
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
  );
};

export default CoursesView;
