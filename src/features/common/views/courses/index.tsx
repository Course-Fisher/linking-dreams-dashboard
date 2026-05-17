import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { EditIcon, GripVerticalIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { LoadingState } from "#/components/common/loading-state";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardAction,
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
} from "#/components/ui/item";
import {
  getCoursesOptions,
  useDeleteCourse,
} from "#/features/common/api/courses";
import type { ICourse } from "../../types";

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
          <img src={item.thumbnail} alt={item.title} />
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
  const { data, isLoading } = useQuery(getCoursesOptions());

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
              <PlusIcon className="size-4" />
              Create
            </Button>
          )}
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {data?.data.map((item) => (
              <CourseItem key={item.id} item={item} isAdmin={isAdmin} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CoursesView;
