import type { UseMutationResult } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "#/components/ui/item";
import type { ICourse } from "#/features/shared/courses/types";

type EditRoute =
  "/instructor/courses/$courseId/edit" | "/admin/courses/$courseId/edit";

type DetailsRoute =
  "/instructor/courses/$courseId" | "/admin/courses/$courseId";

type DeleteMutation = Pick<
  UseMutationResult<unknown, unknown, string, unknown>,
  "mutate" | "isPending"
>;

function CourseItem({
  item,
  editRoute,
  detailsRoute,
  onDeleteClick,
}: {
  item: ICourse;
  editRoute: EditRoute;
  detailsRoute: DetailsRoute;
  onDeleteClick: (id: string) => void;
}) {
  const navigate = useNavigate();
  const description = (item.description ?? "").replace(/<[^>]*>/g, "").trim();

  return (
    <Item variant={item.isPublished ? "default" : "muted"}>
      <ItemMedia variant="image">
        {item.thumbnail ? (
          <img src={item.thumbnail} alt={item.title} />
        ) : (
          <ImagePlaceholderArt className="w-full" />
        )}
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Link
            to={detailsRoute}
            params={{ courseId: item.id }}
            className="hover:underline"
          >
            {item.title}
          </Link>
          {item.sectionsCount !== undefined && (
            <Badge variant="outline" className="ml-2">
              {item.sectionsCount}{" "}
              {item.sectionsCount === 1 ? "section" : "sections"}
            </Badge>
          )}
        </ItemTitle>
        {description && <ItemDescription>{description}</ItemDescription>}
      </ItemContent>
      <ItemActions>
        <Badge
          variant={
            item.isPublished
              ? "success"
              : item.status === "rejected"
                ? "danger"
                : item.status === "pending"
                  ? "warning"
                  : item.status === "reviewed"
                    ? "info"
                    : "neutral"
          }
        >
          {item.isPublished
            ? "Published"
            : item.status === "rejected"
              ? "Failed"
              : item.status === "pending"
                ? "Pending review"
                : item.status === "reviewed"
                  ? "Scheduled"
                  : "Draft"}
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit ${item.title}`}
          onClick={() =>
            navigate({ to: editRoute, params: { courseId: item.id } })
          }
        >
          <SquarePenIcon />
        </Button>
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete ${item.title}`}
          onClick={() => onDeleteClick(item.id)}
        >
          <Trash2Icon />
        </Button>
      </ItemActions>
    </Item>
  );
}

type CourseListProps = {
  courses: ICourse[];
  editRoute: EditRoute;
  detailsRoute: DetailsRoute;
  deleteMutation: DeleteMutation;
};

export function CourseList({
  courses,
  editRoute,
  detailsRoute,
  deleteMutation,
}: CourseListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <>
      <ItemGroup>
        {courses.map((course) => (
          <CourseItem
            key={course.id}
            item={course}
            editRoute={editRoute}
            detailsRoute={detailsRoute}
            onDeleteClick={setDeletingId}
          />
        ))}
      </ItemGroup>

      <DeleteDialog
        isOpen={!!deletingId}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deletingId) {
            deleteMutation.mutate(deletingId, {
              onSuccess: () => setDeletingId(null),
            });
          }
        }}
      />
    </>
  );
}
