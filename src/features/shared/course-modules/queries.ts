import { queryOptions } from "@tanstack/react-query";
import { courseModulesKeys } from "./constants";
import {
	fetchCourseModule,
	fetchCourseModules,
	fetchModuleBundles,
	fetchModuleMatrix,
	fetchOfferResponses,
} from "./services";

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

export const getModuleMatrixOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.matrix(courseId),
		queryFn: () => fetchModuleMatrix(courseId),
		staleTime: 60 * 1000,
	});

export const getModuleBundlesOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.bundles(courseId),
		queryFn: () => fetchModuleBundles(courseId),
		staleTime: 60 * 1000,
	});

export const getOfferResponsesOptions = (courseId: string, moduleId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.offerResponses(moduleId),
		queryFn: () => fetchOfferResponses(courseId, moduleId),
		staleTime: 60 * 1000,
	});
