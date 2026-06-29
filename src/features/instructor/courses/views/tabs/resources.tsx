"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon } from "lucide-react";
import { useState } from "react";
import { ResourcesEmptyArt } from "#/components/shared/course-illustrations";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { ResourceList } from "#/features/instructor/courses/components/resource-list";
import { useCreateResource } from "#/features/instructor/courses/mutations";
import { getResourcesOptions } from "#/features/instructor/courses/queries";

export function CourseResourcesTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getResourcesOptions(courseId));
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));

	const resources = data?.data ?? [];

	const createDialog = (
		<CreateDialog
			title="Create Resource"
			description="Attach a downloadable file or an external link for students."
			isOpen={isOpen}
			onOpenChange={setIsOpen}
		>
			<ResourceForm
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
			/>
		</CreateDialog>
	);

	return (
		<Card className="overflow-hidden">
			<CardHeader className="border-b bg-gradient-to-b from-muted/50 to-transparent">
				<div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
					<PaperclipIcon className="size-5" />
				</div>
				<CardTitle>Resources</CardTitle>
				<CardDescription>
					Supplementary files and links. Drag to reorder.
				</CardDescription>
				<CardAction>{createDialog}</CardAction>
			</CardHeader>

			<CardContent className="pt-5">
				{isLoading ? (
					<div className="flex flex-col gap-2">
						{Array.from({ length: 3 }).map((_, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders
							<Skeleton key={i} className="h-14 w-full rounded-lg" />
						))}
					</div>
				) : resources.length === 0 ? (
					<div className="flex flex-col items-center gap-4 py-10 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-500">
						<ResourcesEmptyArt />
						<div className="flex flex-col gap-1">
							<p className="text-base font-semibold">No resources yet</p>
							<p className="mx-auto max-w-sm text-sm text-muted-foreground">
								Share slides, worksheets, or helpful links to support your
								lessons.
							</p>
						</div>
						{createDialog}
					</div>
				) : (
					<ResourceList resources={resources} courseId={courseId} />
				)}
			</CardContent>
		</Card>
	);
}
