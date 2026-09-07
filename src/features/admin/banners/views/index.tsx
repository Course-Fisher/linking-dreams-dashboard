import { useInfiniteQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { FieldLabel } from "#/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Spinner } from "#/components/ui/spinner";
import { BannerEmptyArt } from "#/features/admin/banners/components/banner-illustrations";
import { getBannersOptions } from "#/features/admin/banners/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { cn } from "#/lib/utils";
import { BannerForm } from "../components/form";
import { BannerItem } from "../components/item";

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

type StatusFilter = "all" | "published" | "draft";

const STATUS_ITEMS: { value: StatusFilter; label: string }[] = [
	{ value: "all", label: "All statuses" },
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
];

const routeApi = getRouteApi("/_protected/admin/banners/");

export function BannersView() {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("banners", "create");

	const { q, status } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();

	const hasFilters = q.trim() !== "" || status !== "all";

	const {
		data,
		isLoading,
		isFetching,
		isFetchingNextPage,
		hasNextPage,
		fetchNextPage,
	} = useInfiniteQuery(
		getBannersOptions({
			search: q.trim() || undefined,
			isPublished: status === "all" ? undefined : status === "published",
		}),
	);

	const banners = data?.pages.flatMap((page) => page.data) ?? [];

	const setSearch = (value: string) =>
		navigate({ search: (prev) => ({ ...prev, q: value }), replace: true });

	const setStatus = (value: string) =>
		navigate({
			search: (prev) => ({ ...prev, status: value as StatusFilter }),
			replace: true,
		});

	const resetFilters = () =>
		navigate({
			search: (prev) => ({ ...prev, q: "", status: "all" as StatusFilter }),
		});

	return (
		<>
			<ListCard
				title="Banners"
				description="Promotional banners shown on the home page."
				action={
					canCreate ? (
						<Button onClick={() => setIsCreateOpen(true)}>
							<PlusIcon />
							Create
						</Button>
					) : undefined
				}
				meta={
					<div className="flex flex-col gap-2 pt-1 @md/card-header:flex-row @md/card-header:items-center">
						<SearchInput
							value={q}
							onSearch={setSearch}
							placeholder="Search banners…"
							className="w-full @md/card-header:w-64"
						/>
						<RadioGroup
							value={status}
							onValueChange={setStatus}
							className="flex flex-row flex-wrap items-center gap-2"
						>
							{STATUS_ITEMS.map((item) => (
								<FieldLabel
									key={item.value}
									htmlFor={`banner-status-${item.value}`}
									className="w-fit flex-row items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm font-normal transition-colors has-data-checked:border-primary has-data-checked:text-primary"
								>
									<RadioGroupItem
										value={item.value}
										id={`banner-status-${item.value}`}
									/>
									{item.label}
								</FieldLabel>
							))}
						</RadioGroup>
						{!isLoading && (
							<Badge
								variant="secondary"
								className="self-start @md/card-header:ml-auto @md/card-header:self-auto"
							>
								{banners.length}
								{hasNextPage ? "+" : ""}{" "}
								{banners.length === 1 ? "banner" : "banners"}
							</Badge>
						)}
					</div>
				}
				isLoading={isLoading}
				loading={
					<LoadingState art={<BannerEmptyArt />} text="Loading banners…" />
				}
				isEmpty={banners.length === 0}
				empty={
					hasFilters ? (
						<EmptyState
							art={<BannerEmptyArt />}
							title="No banners match your filters."
							action={
								<Button variant="outline" onClick={resetFilters}>
									Clear filters
								</Button>
							}
						/>
					) : (
						<EmptyState
							art={<BannerEmptyArt />}
							title="No banners yet, create one to feature it on the home page."
						/>
					)
				}
			>
				<div className="flex flex-col gap-4">
					<div
						className={cn(
							GRID,
							"transition-opacity duration-300 ease-out motion-reduce:transition-none",
							isFetching &&
								!isFetchingNextPage &&
								"pointer-events-none opacity-50",
						)}
					>
						{banners.map((banner) => (
							<BannerItem key={banner.id} item={banner} />
						))}
					</div>
					{hasNextPage && (
						<div className="flex w-full justify-center">
							<Button
								variant="outline"
								onClick={() => fetchNextPage()}
								disabled={isFetchingNextPage}
							>
								{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
								Load More
							</Button>
						</div>
					)}
				</div>
			</ListCard>
			{isCreateOpen && (
				<CreateDialogV2
					title="New Banner"
					description="Manage banners"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<BannerForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</>
	);
}
