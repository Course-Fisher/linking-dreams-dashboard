import type { OrganizationKind } from "#/features/shared/sections/services";
import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ILesson } from "./types";

export async function fetchSectionLessons(
	sectionId: string,
	kind: OrganizationKind,
) {
	const prefix = kind === "platform" ? "admin" : "instructor";
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		`/${prefix}/sections/${sectionId}/lessons`,
		{ params: { limit: 100 } },
	);
	return data;
}
