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
import { Input } from "#/components/ui/input";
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
  sendNotificationSchema,
  type ISendNotificationPayload,
} from "../../schemas/notification";
import type { INotification } from "../../types";
import { Combobox } from "#/components/common/combobox";
import * as React from "react";

import {
  getAdminDashboardCoursesOptions,
  getInstructorDashboardCoursesOptions,
} from "#/features/common/api/courses";
import {
  getAdminDashboardStudentsOptions,
  getInstructorDashboardStudentsOptions,
} from "#/features/common/api/students";

interface NotificationFormProps {
  initialValues?: INotification;
  onSubmit: (values: ISendNotificationPayload) => void;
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
      title: "",
      message: "",
      type: "info" as ISendNotificationPayload["type"],
      recipientType: "course" as ISendNotificationPayload["recipientType"],
      courseId: "",
      studentId: "",
    },
    validators: { onSubmit: sendNotificationSchema },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  const recipientType = useStore(
    form.store,
    (state) => state.values.recipientType,
  );
  const { data: adminCourses, isLoading: isAdminCoursesLoading } = useQuery({
    ...getAdminDashboardCoursesOptions(),
    enabled: role === "admin" && recipientType === "course",
  });

  const { data: instructorCourses, isLoading: isInstructorCoursesLoading } =
    useQuery({
      ...getInstructorDashboardCoursesOptions(),
      enabled: role === "instructor" && recipientType === "course",
    });

  const courses = role === "admin" ? adminCourses : instructorCourses;
  const isCoursesLoading =
    role === "admin" ? isAdminCoursesLoading : isInstructorCoursesLoading;

  const { data: adminStudents, isLoading: isAdminStudentsLoading } = useQuery({
    ...getAdminDashboardStudentsOptions(),
    enabled: role === "admin" && recipientType === "student",
  });
  const { data: instructorStudents, isLoading: isInstructorStudentsLoading } =
    useQuery({
      ...getInstructorDashboardStudentsOptions(),
      enabled: role === "instructor" && recipientType === "student",
    });

  const students = role === "admin" ? adminStudents : instructorStudents;
  const isStudentsLoading =
    role === "admin" ? isAdminStudentsLoading : isInstructorStudentsLoading;

  const courseOptions = React.useMemo(
    () => (courses?.data ?? []).map((c) => ({ label: c.title, value: c.id })),
    [courses],
  );
  const studentOptions = React.useMemo(
    () => (students?.data ?? []).map((s) => ({ label: s.name, value: s.id })),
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
                    </FieldContent>
                    <Select
                      value={field.state.value}
                      onValueChange={(val) => field.handleChange(val as any)}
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
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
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
                    </FieldContent>
                    <Select
                      value={field.state.value}
                      onValueChange={(val) => field.handleChange(val as any)}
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
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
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
                            onSelect={(val) => field.handleChange(val)}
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
                            onSelect={(val) => field.handleChange(val)}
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

      <form.Subscribe
        selector={(state) => [state.isSubmitting, state.canSubmit]}
        children={([isSubmitting, canSubmit]) => (
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              form="notification-form"
              disabled={isSubmitting || isPending || !canSubmit}
            >
              {(isSubmitting || isPending) && <Spinner />}
              {isEdit ? "Update Notification" : "Send Notification"}
            </Button>
          </div>
        )}
      />
    </div>
  );
}
