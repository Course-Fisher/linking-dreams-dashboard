import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ISection } from "./types";

/**
 * The section list is served from a persona-prefixed endpoint. Shared entity
 * forms/lists (which don't know the caller persona) resolve `kind` from the
 * active organization and pass it here.
 */
export type OrganizationKind = "platform" | "instructor";

export async function fetchCourseSections(
	courseId: string,
	kind: OrganizationKind,
) {
	const prefix = kind === "platform" ? "admin" : "instructor";
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		`/${prefix}/courses/${courseId}/sections`,
		{ params: { limit: 100 } },
	);
	return data;
}
