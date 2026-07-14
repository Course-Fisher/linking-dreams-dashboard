import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ILesson } from "./types";

export async function fetchSectionLessons(sectionId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		`/sections/${sectionId}/lessons`,
		{ params: { limit: 100 } },
	);
	return data;
}
