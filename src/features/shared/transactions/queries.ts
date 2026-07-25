import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchCourses } from "#/features/admin/courses/services";
import { transactionsKeys } from "./constants";
import { fetchTransaction, fetchTransactions } from "./services";
import type { TransactionsListParams } from "./types";

export const getTransactionsOptions = (params?: TransactionsListParams) =>
	queryOptions({
		queryKey: transactionsKeys.lists(params as Record<string, unknown>),
		queryFn: () => fetchTransactions(params),
		placeholderData: keepPreviousData,
	});

export const getTransactionOptions = (id: string) =>
	queryOptions({
		queryKey: transactionsKeys.detail(id),
		queryFn: () => fetchTransaction(id),
	});

const transactionCourseListOptions = () =>
	queryOptions({
		queryKey: [...transactionsKeys.all, "course-options"] as const,
		queryFn: () => fetchCourses({ limit: 100 }),
	});

export const getTransactionCourseOptions = () => ({
	...transactionCourseListOptions(),
	select: (page: Awaited<ReturnType<typeof fetchCourses>>) =>
		page.data.map((course) => ({
			label: course.title,
			value: String(course.id),
		})),
});

export const getTransactionInstructorOptions = () => ({
	...transactionCourseListOptions(),
	select: (page: Awaited<ReturnType<typeof fetchCourses>>) => {
		const byId = new Map(
			page.data.flatMap((course) =>
				course.teacher
					? [
							[
								course.teacher.id,
								{ label: course.teacher.name, value: course.teacher.id },
							] as const,
						]
					: [],
			),
		);
		return [...byId.values()].sort((a, b) => a.label.localeCompare(b.label));
	},
});
