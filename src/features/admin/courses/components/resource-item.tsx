"use client";

import {
	useDeleteResource,
	useUpdateResource,
} from "#/features/admin/courses/api-resources";
import type { IResource } from "#/features/admin/courses/types";
import { ResourceItem as SharedResourceItem } from "#/features/shared/resources/components/resource-item";

export function ResourceItem(props: {
	item: IResource;
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	return (
		<SharedResourceItem
			{...props}
			useUpdateResource={useUpdateResource}
			useDeleteResource={useDeleteResource}
		/>
	);
}
