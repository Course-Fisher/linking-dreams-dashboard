import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type { ILesson } from "./types";

// `GET /sections/:sectionId/lessons` is a single shared route (no persona
// prefix) — same URL for admin and instructor, gated by permission on the
// backend.
export async function fetchSectionLessons(sectionId: string) {
	const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
		`/sections/${sectionId}/lessons`,
		{ params: { limit: 100 } },
	);
	return data;
}
