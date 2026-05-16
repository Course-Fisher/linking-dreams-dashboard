import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { EditDialog } from "#/components/common/dialog/edit-dialog";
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
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
} from "#/features/common/api/courses";
import { CourseForm } from "../../components/form/course";
import type { ICourse } from "../../types";

function CourseItem({ item, isAdmin }: { item: ICourse; isAdmin?: boolean }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updateMutation = useUpdateCourse(() => setIsEditOpen(false));
  const deleteMutation = useDeleteCourse(() => setIsDeleteOpen(false));

  return (
    <>
      <Item variant={item.isPublished ? "primary" : "muted"}>
        <ItemMedia variant="icon">
          <GripVerticalIcon />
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
            onClick={() => setIsEditOpen(true)}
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

      {isEditOpen && (
        <EditDialog
          title="Edit"
          description="Update the content of the section"
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        >
          <CourseForm
            initialValues={item}
            onSubmit={(values) =>
              updateMutation.mutate({ id: item.id, data: values })
            }
            isPending={updateMutation.isPending}
          />
        </EditDialog>
      )}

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
  const [isOpen, setIsOpen] = useState(false);

  const createMutation = useCreateCourse(() => setIsOpen(false));
  const { data, isLoading } = useQuery(getCoursesOptions());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Management</CardTitle>
        <CardDescription>Manage sections</CardDescription>
        <CardAction>
          {!isAdmin && (
            <CreateDialog
              title="Create Course"
              description="Create new course"
              isOpen={isOpen}
              onOpenChange={setIsOpen}
            >
              <CourseForm
                onSubmit={(values) => createMutation.mutate(values)}
                isPending={createMutation.isPending}
              />
            </CreateDialog>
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
