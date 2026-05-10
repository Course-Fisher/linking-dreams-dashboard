import { DataTableActions } from "#/components/common/table/data-table-actions";
import { SectionForm } from "#/features/common/components/form/section";
import { sectionColumns } from "#/features/common/components/table/columns/section";
import type { ISection } from "#/features/common/types";
import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useDeleteInstructorSection,
  useUpdateInstructorSection,
} from "../../api";

const ActionCell = ({ item }: { item: ISection }) => {
  const updateMutation = useUpdateInstructorSection(item.courseId);
  const deleteMutation = useDeleteInstructorSection(item.courseId);

  return (
    <DataTableActions
      item={item}
      mutationUpdate={updateMutation}
      mutationDelete={deleteMutation}
      EditForm={SectionForm}
    />
  );
};

export const columns: ColumnDef<ISection>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div>
        <Link
          to="/instructor/courses/$courseId/$chapterId"
          params={{
            courseId: row.original.courseId,
            chapterId: row.original.id,
          }}
          className="font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm text-primary"
        >
          {row.original.title}
        </Link>
        <p className="text-sm text-muted-foreground max-w-72 truncate">
          {row.original.description}
        </p>
      </div>
    ),
  },
  ...sectionColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell item={row.original} />,
  },
];
