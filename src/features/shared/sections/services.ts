import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ISection } from "./types";

export type OrganizationKind = "platform" | "instructor";

export async function fetchCourseSections(courseId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
		`/courses/${courseId}/sections`,
		{ params: { limit: 100 } },
	);
	return data;
}
