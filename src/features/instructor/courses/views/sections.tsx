import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { SectionForm } from "#/features/common/components/form/section";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  getInstructorSectionsOptions,
  useCreateInstructorSection,
} from "../api";
import { columns } from "../components/columns/section";

const InstructorSectionsView = ({ courseId }: { courseId: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  const createMutation = useCreateInstructorSection(courseId);
  const { data, isLoading } = useQuery(getInstructorSectionsOptions(courseId));

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <FeatureHeader
        title="Manage Sections"
        description="Manage the sections for this course. Click the button below to create a new section."
      >
        <CreateDialog
          title="Create Section"
          description="Enter the details for your new section. Click save when you're done."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <SectionForm
            onSubmit={(values) => {
              createMutation.mutate(values, {
                onSuccess: () => setIsOpen(false),
              });
            }}
            isPending={createMutation.isPending}
          />
        </CreateDialog>
      </FeatureHeader>

      <DataTable
        columns={columns}
        data={data || []}
        searchKey="title"
        searchPlaceholder="Search sections..."
      />
    </div>
  );
};

export default InstructorSectionsView;
