import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useQuery } from "@tanstack/react-query";
import {
  FileTextIcon,
  HelpCircleIcon,
  PlusIcon,
  TrashIcon,
  VideoIcon,
  PencilIcon,
} from "lucide-react";
import { useState } from "react";
import {
  useCreateInstructorLesson,
  useUpdateInstructorLesson,
  useDeleteInstructorLesson,
  getInstructorSectionsOptions,
  useCreateInstructorSection,
  useUpdateInstructorSection,
  useDeleteInstructorSection,
} from "../api";
import { LessonForm } from "@/features/common/components/form/lesson";
import { SectionForm } from "@/features/common/components/form/section";
import { EditDialog } from "@/components/common/dialog/edit-dialog";
import { DeleteDialog } from "@/components/common/dialog/delete-dialog";
import type { ILesson, ISection } from "@/features/common/types";

export function CurriculumEditor({ courseId }: { courseId: string }) {
  const [activeSection, setActiveSection] = useState<{
    type: "create" | "edit";
    data?: ISection;
  } | null>(null);

  const { data: sections, isLoading: isSectionsLoading } = useQuery(
    getInstructorSectionsOptions(courseId),
  );
  const createSection = useCreateInstructorSection(courseId);
  const updateSection = useUpdateInstructorSection(courseId);

  if (isSectionsLoading) return <div>Loading curriculum...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Course Curriculum</h3>
        <Button size="sm" onClick={() => setActiveSection({ type: "create" })}>
          <PlusIcon className="mr-2 h-4 w-4" /> Add Section
        </Button>
      </div>

      <EditDialog
        title={
          activeSection?.type === "create" ? "Add Section" : "Edit Section"
        }
        description="Organize your course by adding sections and lessons."
        isOpen={!!activeSection}
        onOpenChange={(open) => !open && setActiveSection(null)}
      >
        {activeSection && (
          <SectionForm
            initialValues={activeSection.data}
            onSubmit={(values) => {
              if (activeSection.type === "create") {
                createSection.mutate(
                  {
                    ...values,
                    order: (sections?.length || 0) + 1,
                  },
                  { onSuccess: () => setActiveSection(null) },
                );
              } else if (activeSection.data) {
                updateSection.mutate(
                  {
                    id: activeSection.data.id,
                    data: values,
                  },
                  { onSuccess: () => setActiveSection(null) },
                );
              }
            }}
            isPending={createSection.isPending || updateSection.isPending}
          />
        )}
      </EditDialog>

      <div className="space-y-4">
        {sections?.map((section) => (
          <SectionItem
            key={section.id}
            section={section}
            courseId={courseId}
            onEdit={() => setActiveSection({ type: "edit", data: section })}
          />
        ))}
      </div>
    </div>
  );
}

function SectionItem({
  section,
  courseId,
  onEdit,
}: {
  section: ISection;
  courseId: string;
  onEdit: () => void;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeLesson, setActiveLesson] = useState<{
    type: "create" | "edit";
    data?: ILesson;
  } | null>(null);
  const [isDeleteSectionOpen, setIsDeleteSectionOpen] = useState(false);

  const deleteSection = useDeleteInstructorSection(courseId);
  const createLesson = useCreateInstructorLesson(courseId, section.id);
  const updateLesson = useUpdateInstructorLesson(courseId);
  const deleteLesson = useDeleteInstructorLesson(courseId);

  const [lessonToDelete, setLessonToDelete] = useState<ILesson | null>(null);

  const lessons = section.lessons || [];

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <div className="flex items-center gap-4">
            <CollapsibleTrigger asChild>
              <CardTitle className="text-md cursor-pointer hover:underline">
                Section {section.order}: {section.title}
              </CardTitle>
            </CollapsibleTrigger>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            >
              <PencilIcon className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveLesson({ type: "create" })}
            >
              <PlusIcon className="mr-2 h-4 w-4" /> Add Lesson
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive"
              onClick={() => setIsDeleteSectionOpen(true)}
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <EditDialog
              title={
                activeLesson?.type === "create" ? "Add Lesson" : "Edit Lesson"
              }
              description="Fill in the details for your lesson content."
              isOpen={!!activeLesson}
              onOpenChange={(open) => !open && setActiveLesson(null)}
            >
              {activeLesson && (
                <LessonForm
                  initialValues={activeLesson.data}
                  onSubmit={(values) => {
                    if (activeLesson.type === "create") {
                      createLesson.mutate(
                        {
                          ...values,
                          order: (lessons?.length || 0) + 1,
                        },
                        { onSuccess: () => setActiveLesson(null) },
                      );
                    } else if (activeLesson.data) {
                      updateLesson.mutate(
                        {
                          id: activeLesson.data.id,
                          data: values,
                        },
                        { onSuccess: () => setActiveLesson(null) },
                      );
                    }
                  }}
                  isPending={createLesson.isPending || updateLesson.isPending}
                />
              )}
            </EditDialog>

            <DeleteDialog
              title="Delete Section"
              description={`Are you sure you want to delete the section "${section.title}" and all its lessons?`}
              isOpen={isDeleteSectionOpen}
              onOpenChange={setIsDeleteSectionOpen}
              isPending={deleteSection.isPending}
              onConfirm={() => {
                deleteSection.mutate(section.id, {
                  onSuccess: () => setIsDeleteSectionOpen(false),
                });
              }}
            />

            <DeleteDialog
              title="Delete Lesson"
              description={`Are you sure you want to delete the lesson "${lessonToDelete?.title}"?`}
              isOpen={!!lessonToDelete}
              onOpenChange={(open) => !open && setLessonToDelete(null)}
              isPending={deleteLesson.isPending}
              onConfirm={() => {
                if (lessonToDelete) {
                  deleteLesson.mutate(lessonToDelete.id, {
                    onSuccess: () => setLessonToDelete(null),
                  });
                }
              }}
            />

            <div className="space-y-2">
              {lessons.length === 0 && (
                <div className="text-sm text-muted-foreground italic">
                  No lessons in this section.
                </div>
              )}
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between p-2 rounded-md border bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    {lesson.type === "video" && (
                      <VideoIcon className="h-4 w-4 text-blue-500" />
                    )}
                    {lesson.type === "text" && (
                      <FileTextIcon className="h-4 w-4 text-green-500" />
                    )}
                    {lesson.type === "quiz" && (
                      <HelpCircleIcon className="h-4 w-4 text-orange-500" />
                    )}
                    <span className="text-sm font-medium">{lesson.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        setActiveLesson({ type: "edit", data: lesson })
                      }
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setLessonToDelete(lesson)}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

