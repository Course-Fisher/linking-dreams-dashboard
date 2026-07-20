import { queryOptions } from "@tanstack/react-query";
import { courseModulesKeys } from "./constants";
import { fetchCourseModule, fetchCourseModules } from "./services";

export const getCourseModulesOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.lists(courseId),
		queryFn: () => fetchCourseModules(courseId),
		staleTime: 60 * 1000,
	});

export const getCourseModuleOptions = (courseId: string, moduleId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.detail(moduleId),
		queryFn: () => fetchCourseModule(courseId, moduleId),
		staleTime: 60 * 1000,
	});
