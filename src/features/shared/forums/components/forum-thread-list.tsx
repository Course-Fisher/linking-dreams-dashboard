import { useInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { SelectFilter } from "#/components/shared/select-filter";
import { Button } from "#/components/ui/button";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import { toSectionFilterParam } from "#/features/shared/sections/constants";
import {
	ALL_TYPES_VALUE,
	THREAD_SORT_LABELS,
	THREAD_SORTS,
	THREAD_TYPE_LABELS,
	THREAD_TYPES,
	type ThreadSort,
} from "../constants";
import { getForumThreadsOptions } from "../queries";
import { ForumThreadRow } from "./forum-thread-row";

export interface IThreadFilters {
	search: string;
	sectionFilter: string;
	typeFilter: string;
	sort: ThreadSort;
}

export function ForumThreadFilters({
	courseId,
	filters,
	onChange,
}: {
	courseId: string;
	filters: IThreadFilters;
	onChange: (next: IThreadFilters) => void;
}) {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<SearchInput
				defaultValue={filters.search}
				placeholder="Search threads"
				className="w-full sm:w-56"
				onSearch={(search) => onChange({ ...filters, search })}
			/>
			<SectionFilter
				courseId={courseId}
				value={filters.sectionFilter}
				onValueChange={(sectionFilter) =>
					onChange({ ...filters, sectionFilter })
				}
			/>
			<SelectFilter
				value={filters.typeFilter}
				placeholder="All types"
				className="w-[150px]"
				items={[
					{ value: ALL_TYPES_VALUE, label: "All types" },
					...THREAD_TYPES.map((value) => ({
						value,
						label: THREAD_TYPE_LABELS[value],
					})),
				]}
				onValueChange={(typeFilter) => onChange({ ...filters, typeFilter })}
			/>
			<SelectFilter
				value={filters.sort}
				className="w-[170px]"
				items={THREAD_SORTS.map((value) => ({
					value,
					label: THREAD_SORT_LABELS[value],
				}))}
				onValueChange={(sort) =>
					onChange({ ...filters, sort: sort as ThreadSort })
				}
			/>
		</div>
	);
}

export function ForumThreadList({
	courseId,
	filters,
	onSelect,
}: {
	courseId: string;
	filters: IThreadFilters;
	onSelect: (threadId: number) => void;
}) {
	const {
		data,
		isLoading,
		isError,
		refetch,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
	} = useInfiniteQuery(
		getForumThreadsOptions(courseId, {
			search: filters.search || undefined,
			sectionId: toSectionFilterParam(filters.sectionFilter),
			type:
				filters.typeFilter === ALL_TYPES_VALUE
					? undefined
					: (filters.typeFilter as (typeof THREAD_TYPES)[number]),
			sort: filters.sort,
		}),
	);

	if (isLoading) {
		return <LoadingState art={<QaEmptyArt />} text="Loading threads…" />;
	}
	if (isError) {
		return (
			<ErrorState text="Couldn't load the forum." reset={() => refetch()} />
		);
	}

	const threads = data?.pages.flatMap((page) => page.data) ?? [];

	if (threads.length === 0) {
		return (
			<EmptyState
				art={<QaEmptyArt />}
				title={
					filters.search || filters.sort === "unanswered"
						? "No threads match those filters"
						: "No threads yet"
				}
			/>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<ItemGroup>
				{threads.map((thread) => (
					<ForumThreadRow key={thread.id} thread={thread} onSelect={onSelect} />
				))}
			</ItemGroup>

			{hasNextPage && (
				<Button
					variant="outline"
					size="sm"
					className="self-center"
					disabled={isFetchingNextPage}
					onClick={() => fetchNextPage()}
				>
					{isFetchingNextPage && <Spinner data-icon="inline-start" />}
					Load more
				</Button>
			)}
		</div>
	);
}
