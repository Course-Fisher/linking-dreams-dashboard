import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { courseModulesKeys } from "./constants";
import {
	fetchCourseModule,
	fetchCourseModules,
	fetchModuleBundles,
	fetchModuleMatrix,
	fetchOfferResponses,
} from "./services";

export const getCourseModulesOptions = (persona: Persona, courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.lists(persona, courseId),
		queryFn: () => fetchCourseModules(persona, courseId),
		staleTime: 60 * 1000,
	});

export const getCourseModuleOptions = (
	persona: Persona,
	courseId: string,
	moduleId: string,
) =>
	queryOptions({
		queryKey: courseModulesKeys.detail(persona, moduleId),
		queryFn: () => fetchCourseModule(persona, courseId, moduleId),
		staleTime: 60 * 1000,
	});

export const getModuleMatrixOptions = (persona: Persona, courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.matrix(persona, courseId),
		queryFn: () => fetchModuleMatrix(persona, courseId),
		staleTime: 60 * 1000,
	});

export const getModuleBundlesOptions = (persona: Persona, courseId: string) =>
	queryOptions({
		queryKey: courseModulesKeys.bundles(persona, courseId),
		queryFn: () => fetchModuleBundles(persona, courseId),
		staleTime: 60 * 1000,
	});

export const getOfferResponsesOptions = (
	persona: Persona,
	courseId: string,
	moduleId: string,
) =>
	queryOptions({
		queryKey: courseModulesKeys.offerResponses(persona, moduleId),
		queryFn: () => fetchOfferResponses(persona, courseId, moduleId),
		staleTime: 60 * 1000,
	});
