import { useQuery } from "@tanstack/react-query";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { SearchInput } from "#/components/shared/search-input";
import { SelectFilter } from "#/components/shared/select-filter";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { getCoursesPageOptions } from "#/features/admin/courses/queries";
import {
	useDeleteShowcaseRail,
	useSetShowcaseRail,
} from "#/features/admin/showcase/mutations";
import { getShowcaseRailsOptions } from "#/features/admin/showcase/queries";
import type { ShowcaseRailKey } from "#/features/admin/showcase/types";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const GLOBAL = "global";

const RAIL_ITEMS = [
	{ value: "recommended", label: "Recommended for you" },
	{ value: "featured", label: "Featured courses" },
];

interface PinnedCourse {
	id: number;
	title: string;
}

export function ShowcaseView() {
	const canUpdate = useHasPermission("courses", "update");
	const [railKey, setRailKey] = useState<ShowcaseRailKey>("recommended");
	const [category, setCategory] = useState<string>(GLOBAL);
	const [pinned, setPinned] = useState<PinnedCourse[]>([]);
	const [search, setSearch] = useState("");

	const { data: rails } = useQuery(getShowcaseRailsOptions());
	const { data: categories } = useQuery(getCategoriesOptions());
	const { data: results, isFetching } = useQuery({
		...getCoursesPageOptions({
			search: search.trim() || undefined,
			isPublished: true,
			limit: 8,
		}),
	});

	const setRail = useSetShowcaseRail();
	const deleteRail = useDeleteShowcaseRail();

	const categoryId = category === GLOBAL ? null : Number(category);

	const currentRail = useMemo(
		() =>
			rails?.find((r) => r.key === railKey && r.categoryId === categoryId) ??
			null,
		[rails, railKey, categoryId],
	);

	useEffect(() => {
		setPinned(
			currentRail?.courses.map((c) => ({
				id: c.courseId,
				title: c.course.title,
			})) ?? [],
		);
	}, [currentRail]);

	const categoryItems = [
		{ value: GLOBAL, label: "All categories (global)" },
		...(categories ?? []).map((c) => ({
			value: String(c.id),
			label: c.title,
		})),
	];

	const pinnedIds = new Set(pinned.map((p) => p.id));
	const candidates = (results?.data ?? []).filter(
		(c) => !pinnedIds.has(Number(c.id)),
	);

	const move = (index: number, delta: number) => {
		const next = [...pinned];
		const target = index + delta;
		if (target < 0 || target >= next.length) return;
		[next[index], next[target]] = [next[target], next[index]];
		setPinned(next);
	};

	const save = () =>
		setRail.mutate({
			key: railKey,
			categoryId,
			courseIds: pinned.map((p) => p.id),
		});

	return (
		<div className="grid gap-4 lg:grid-cols-2">
			<ListCard
				title="Pinned courses"
				description="These appear first, in this order. When fewer than 10 are pinned the app fills the rest automatically from the student's chosen category."
				action={
					<div className="flex flex-wrap items-center gap-2">
						<SelectFilter
							value={railKey}
							onValueChange={(v) => setRailKey(v as ShowcaseRailKey)}
							items={RAIL_ITEMS}
						/>
						<SelectFilter
							value={category}
							onValueChange={setCategory}
							items={categoryItems}
						/>
					</div>
				}
				isEmpty={pinned.length === 0}
				empty={<EmptyState title="Nothing pinned yet" />}
				footer={
					canUpdate && (
						<div className="flex w-full justify-between gap-2">
							<Button
								variant="outline"
								disabled={!currentRail || deleteRail.isPending}
								onClick={() => currentRail && deleteRail.mutate(currentRail.id)}
							>
								Clear pins
							</Button>
							<Button onClick={save} disabled={setRail.isPending}>
								Save order
							</Button>
						</div>
					)
				}
			>
				<ul className="flex flex-col gap-2">
					{pinned.map((course, index) => (
						<li
							key={course.id}
							className="flex items-center gap-2 rounded-md border p-2"
						>
							<Badge variant="secondary">{index + 1}</Badge>
							<span className="min-w-0 flex-1 truncate text-sm">
								{course.title}
							</span>
							{canUpdate && (
								<>
									<Button
										size="icon"
										variant="ghost"
										aria-label="Move up"
										disabled={index === 0}
										onClick={() => move(index, -1)}
									>
										<ArrowUpIcon />
									</Button>
									<Button
										size="icon"
										variant="ghost"
										aria-label="Move down"
										disabled={index === pinned.length - 1}
										onClick={() => move(index, 1)}
									>
										<ArrowDownIcon />
									</Button>
									<Button
										size="icon"
										variant="ghost"
										aria-label="Remove"
										onClick={() =>
											setPinned(pinned.filter((p) => p.id !== course.id))
										}
									>
										<XIcon />
									</Button>
								</>
							)}
						</li>
					))}
				</ul>
			</ListCard>

			<ListCard
				title="Add courses"
				description="Search published courses to pin."
				toolbar={
					<SearchInput onSearch={setSearch} placeholder="Search courses…" />
				}
				isLoading={isFetching && !results}
				isEmpty={candidates.length === 0}
				empty={<EmptyState title="No courses found" />}
			>
				<ul className="flex flex-col gap-2">
					{candidates.map((course) => (
						<li
							key={course.id}
							className="flex items-center gap-2 rounded-md border p-2"
						>
							<span className="min-w-0 flex-1 truncate text-sm">
								{course.title}
							</span>
							{canUpdate && (
								<Button
									size="sm"
									variant="outline"
									onClick={() =>
										setPinned([
											...pinned,
											{ id: Number(course.id), title: course.title },
										])
									}
								>
									<PlusIcon /> Pin
								</Button>
							)}
						</li>
					))}
				</ul>
			</ListCard>
		</div>
	);
}
