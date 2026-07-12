"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { stripHtml } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import {
	useCreateStudentResource,
	useDeleteResource,
	useUpdateResource,
} from "#/features/instructor/courses/mutations";
import { getStudentResourcesOptions } from "#/features/instructor/courses/queries";
import type { IResource } from "#/features/instructor/courses/types";
import type { IStudentCourseProgress } from "../types";

function StudentResourceRow({ item }: { item: IResource }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const updateMutation = useUpdateResource(() => setIsEditOpen(false));
	const deleteMutation = useDeleteResource(() => setIsDeleteOpen(false));

	return (
		<div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5">
			<div className="flex min-w-0 flex-1 flex-col gap-0.5">
				<span className="truncate text-sm font-medium">{item.title}</span>
				{item.description && (
					<span className="truncate text-xs text-muted-foreground">
						{stripHtml(item.description)}
					</span>
				)}
			</div>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Edit resource"
				onClick={() => setIsEditOpen(true)}
			>
				<PencilIcon />
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Delete resource"
				className="text-muted-foreground hover:text-destructive"
				onClick={() => setIsDeleteOpen(true)}
			>
				<Trash2Icon />
			</Button>

			<FormDialog
				title="Edit"
				description="Update this student's resource"
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<ResourceForm
					initialValues={item}
					onSubmit={(values) =>
						updateMutation.mutate({ id: item.id, data: values })
					}
					isPending={updateMutation.isPending}
					onCancel={() => setIsEditOpen(false)}
				/>
			</FormDialog>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</div>
	);
}

export function StudentResourcesTab({
	studentId,
	courses,
}: {
	studentId: string;
	courses: IStudentCourseProgress[];
}) {
	const [courseId, setCourseId] = useState(
		() => courses[0]?.courseId.toString() ?? "",
	);
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const { data, isLoading } = useQuery({
		...getStudentResourcesOptions(studentId, courseId),
		enabled: !!courseId,
	});
	const createMutation = useCreateStudentResource(studentId, courseId, () =>
		setIsCreateOpen(false),
	);

	if (courses.length === 0) {
		return (
			<Empty>
				<EmptyTitle>No courses</EmptyTitle>
				<EmptyDescription>
					This student must be enrolled in one of your courses first.
				</EmptyDescription>
			</Empty>
		);
	}

	const resources = data?.data ?? [];

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-3">
				<Select value={courseId} onValueChange={setCourseId}>
					<SelectTrigger className="w-64">
						<SelectValue placeholder="Select a course" />
					</SelectTrigger>
					<SelectContent>
						{courses.map((c) => (
							<SelectItem key={c.courseId} value={c.courseId.toString()}>
								{c.courseTitle}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<FormDialog
					title="Add Resource"
					description="Personalized material for this student only"
					open={isCreateOpen}
					onOpenChange={setIsCreateOpen}
					trigger={
						<Button>
							<PlusIcon />
							Create
						</Button>
					}
				>
					<ResourceForm
						onSubmit={(values) => createMutation.mutate(values)}
						isPending={createMutation.isPending}
						onCancel={() => setIsCreateOpen(false)}
					/>
				</FormDialog>
			</div>

			{isLoading ? (
				<div className="py-6 text-center text-sm text-muted-foreground">
					Loading…
				</div>
			) : resources.length === 0 ? (
				<Empty>
					<PaperclipIcon className="mx-auto size-8 text-muted-foreground/50" />
					<EmptyTitle>No resources yet</EmptyTitle>
					<EmptyDescription>
						Add personalized study materials or files for this student.
					</EmptyDescription>
				</Empty>
			) : (
				<div className="flex flex-col gap-2">
					{resources.map((resource) => (
						<StudentResourceRow key={resource.id} item={resource} />
					))}
				</div>
			)}
		</div>
	);
}
