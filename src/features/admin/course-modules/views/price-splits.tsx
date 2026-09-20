"use client";

import { useQuery } from "@tanstack/react-query";
import { EyeIcon } from "lucide-react";
import { useRef, useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { UnsavedHint } from "#/components/shared/unsaved-hint";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	ModuleBundleBoard,
	type ModuleBundleBoardHandle,
} from "#/features/admin/course-modules/components/module-bundle-board";
import { toMinor } from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitDonut } from "#/features/admin/course-modules/components/price-split/price-split-donut";
import { buildPriceSegments } from "#/features/admin/course-modules/components/price-split/segments";
import { getCourseOptions } from "#/features/admin/courses/queries";
import {
	getCourseModulesOptions,
	getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { usePersona } from "#/features/shared/organization/current-access-context";

export function PriceSplitsPage({ courseId }: { courseId: string }) {
	const persona = usePersona();
	const [isSettlementOpen, setIsSettlementOpen] = useState(false);
	const boardRef = useRef<ModuleBundleBoardHandle>(null);
	const [isDirty, setIsDirty] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const courseQuery = useQuery(getCourseOptions(courseId));
	const modulesQuery = useQuery(getCourseModulesOptions(persona, courseId));
	const modules = modulesQuery.data?.data ?? [];
	const bundlesQuery = useQuery({
		...getModuleBundlesOptions(persona, courseId),
		enabled: modules.length > 1,
	});

	const isLoading =
		courseQuery.isLoading ||
		modulesQuery.isLoading ||
		(modules.length > 1 && bundlesQuery.isLoading);
	const isError =
		courseQuery.isError || modulesQuery.isError || bundlesQuery.isError;

	if (!isLoading && !isError && (!courseQuery.data || modules.length === 0)) {
		return (
			<EmptyState
				art={<SessionsEmptyArt />}
				title="Schedule live classes first, price settlements divide their price once they exist."
			/>
		);
	}

	const course = courseQuery.data;
	const discounted = Number(course?.discountedPrice ?? 0);
	const listPrice = Number(course?.price ?? 0);
	const effectiveCoursePrice =
		discounted > 0 && discounted < listPrice ? discounted : listPrice;
	const targetMinor = course ? toMinor(effectiveCoursePrice) : 0;
	const segments = buildPriceSegments(modules, bundlesQuery.data ?? []);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4">
			<UnsavedHint />
			<ListCard
				title="Price-split bundles"
				description="Drag live classes into a group to bundle them for a single price; whatever's left over stays its own purchase."
				action={
					!isLoading &&
					!isError && (
						<div className="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								onClick={() => setIsSettlementOpen(true)}
							>
								<EyeIcon />
								View
							</Button>
							<Button
								size="sm"
								onClick={() => boardRef.current?.save()}
								disabled={!isDirty || isSaving}
							>
								{isSaving && <Spinner data-icon="inline-start" />}
								Save changes
							</Button>
						</div>
					)
				}
				isLoading={isLoading}
				isError={isError}
				loading={
					<LoadingState
						art={<SessionsEmptyArt />}
						text="Loading price splits…"
					/>
				}
				error={
					<ErrorState
						text="Couldn't load price splits."
						reset={() => {
							courseQuery.refetch();
							modulesQuery.refetch();
							bundlesQuery.refetch();
						}}
					/>
				}
				contentClassName="gap-6"
			>
				{course && (
					<ModuleBundleBoard
						ref={boardRef}
						courseId={courseId}
						modules={modules}
						bundles={bundlesQuery.data ?? []}
						coursePrice={effectiveCoursePrice}
						onDirtyChange={setIsDirty}
						onPendingChange={setIsSaving}
					/>
				)}
			</ListCard>

			<ViewDialog
				title="Price settlement"
				description="How the course price currently divides across its live classes."
				open={isSettlementOpen}
				onOpenChange={setIsSettlementOpen}
			>
				<PriceSplitDonut segments={segments} targetMinor={targetMinor} />
			</ViewDialog>
		</div>
	);
}
