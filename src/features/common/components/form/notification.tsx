import { Button } from "#/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldContent,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { useForm } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-store";
import { useQuery } from "@tanstack/react-query";
import {
  notificationSchema,
  type ICreateNotificationPayload,
} from "../../schemas/notification";
import type { INotification } from "../../types";
import { Combobox } from "@/components/common/combobox";
import * as React from "react";
import { cn } from "@/lib/utils";

import { getInstructorCoursesOptions } from "@/features/instructor/courses/api";
import { getAdminCoursesOptions } from "@/features/admin/courses/api";
import { getAdminStudentsOptions } from "@/features/admin/students/api";
import { getInstructorStudentsOptions } from "@/features/instructor/students/api";

interface NotificationFormProps {
  initialValues?: INotification;
  onSubmit: (values: ICreateNotificationPayload) => void;
  isPending: boolean;
  role: "admin" | "instructor";
}

export function NotificationForm({
  initialValues,
  onSubmit,
  isPending,
  role,
}: NotificationFormProps) {
  const isEdit = !!initialValues;

  const form = useForm({
    defaultValues: {
      title: initialValues?.title ?? "",
      message: initialValues?.message ?? "",
      type: (initialValues?.type ??
        "info") as ICreateNotificationPayload["type"],
      recipientType: (initialValues?.recipientType ??
        "course") as ICreateNotificationPayload["recipientType"],
      courseId: initialValues?.courseId ?? "",
      studentId: initialValues?.studentId ?? "",
    },
    validators: { onSubmit: notificationSchema },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  const recipientType = useStore(
    form.store,
    (state) => state.values.recipientType,
  );
  const { data: adminCourses, isLoading: isAdminCoursesLoading } = useQuery({
    ...getAdminCoursesOptions(),
    enabled: role === "admin" && recipientType === "course",
  });

  const { data: instructorCourses, isLoading: isInstructorCoursesLoading } =
    useQuery({
      ...getInstructorCoursesOptions(),
      enabled: role === "instructor" && recipientType === "course",
    });

  const courses = role === "admin" ? adminCourses : instructorCourses;
  const isCoursesLoading =
    role === "admin" ? isAdminCoursesLoading : isInstructorCoursesLoading;

  const { data: adminStudents, isLoading: isAdminStudentsLoading } = useQuery({
    ...getAdminStudentsOptions(),
    enabled: role === "admin" && recipientType === "student",
  });
  const { data: instructorStudents, isLoading: isInstructorStudentsLoading } =
    useQuery({
      ...getInstructorStudentsOptions(),
      enabled: role === "instructor" && recipientType === "student",
    });

  const students = role === "admin" ? adminStudents : instructorStudents;
  const isStudentsLoading =
    role === "admin" ? isAdminStudentsLoading : isInstructorStudentsLoading;

  const courseOptions = React.useMemo(
    () => (courses ?? []).map((c) => ({ label: c.title, value: c.id })),
    [courses],
  );
  const studentOptions = React.useMemo(
    () => (students ?? []).map((s) => ({ label: s.name, value: s.id })),
    [students],
  );

  return (
    <div className="space-y-6">
      <form
        id="notification-form"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name="title">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Notification title"
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="message">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Message</FieldLabel>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Type your message here..."
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="type">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="notification-type">
                        Alert Type
                      </FieldLabel>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                    <Select
                      name={field.name}
                      value={field.state.value}
                      onValueChange={(val) =>
                        field.handleChange(
                          val as ICreateNotificationPayload["type"],
                        )
                      }
                    >
                      <SelectTrigger
                        id="notification-type"
                        aria-invalid={isInvalid}
                      >
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info">Info</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="warning">Warning</SelectItem>
                        <SelectItem value="error">Error</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="recipientType">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="notification-recipient">
                        Send To
                      </FieldLabel>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                    <Select
                      name={field.name}
                      value={field.state.value}
                      onValueChange={(val) =>
                        field.handleChange(
                          val as ICreateNotificationPayload["recipientType"],
                        )
                      }
                    >
                      <SelectTrigger
                        id="notification-recipient"
                        aria-invalid={isInvalid}
                      >
                        <SelectValue placeholder="Select recipient" />
                      </SelectTrigger>
                      <SelectContent>
                        {role === "admin" && (
                          <SelectItem value="all">Everyone</SelectItem>
                        )}
                        <SelectItem value="course">Entire Course</SelectItem>
                        <SelectItem value="student">
                          Specific Student
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                );
              }}
            </form.Field>
          </div>

          <form.Subscribe selector={(state) => state.values.recipientType}>
            {(recipientType) => (
              <>
                {recipientType === "course" && (
                  <form.Field name="courseId">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel>Select Course</FieldLabel>
                          <Combobox
                            items={courseOptions}
                            value={field.state.value}
                            onSelect={field.handleChange}
                            placeholder="Select a course..."
                            searchPlaceholder="Search courses..."
                            isLoading={isCoursesLoading}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                )}
                {recipientType === "student" && (
                  <form.Field name="studentId">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel>Select Student</FieldLabel>
                          <Combobox
                            items={studentOptions}
                            value={field.state.value}
                            onSelect={field.handleChange}
                            placeholder="Select a student..."
                            searchPlaceholder="Search students..."
                            isLoading={isStudentsLoading}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                )}
              </>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>

      <div className="flex justify-end gap-3">
        <Button type="submit" form="notification-form" disabled={isPending}>
          {isPending && <Spinner />}
          {isEdit ? "Update Notification" : "Send Notification"}
        </Button>
      </div>
    </div>
  );
}

function Input({ ...props }: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        props.className,
      )}
    />
  );
}
