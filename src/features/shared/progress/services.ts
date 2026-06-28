import { axiosInstance } from "#/lib/api-client";
import type { ICourseProgressOverview } from "./types";

export async function getCourseProgressOverview(courseId: string) {
	const { data } = await axiosInstance.get<ICourseProgressOverview>(
		`/courses/${courseId}/progress/overview`,
	);
	return data;
}
