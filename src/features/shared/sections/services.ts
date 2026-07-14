import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type {
	ISection,
	ISectionStudentsResponse,
	SectionStudentsParams,
} from "./types";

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

export async function fetchSectionStudents(
	sectionId: string,
	params?: SectionStudentsParams,
) {
	const { data } = await axiosInstance.get<ISectionStudentsResponse>(
		`/sections/${sectionId}/students`,
		{ params: { limit: 10, page: 1, ...params } },
	);
	return data;
}
