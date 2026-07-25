"use client";

import { WandSparklesIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { TooltipProvider } from "#/components/ui/tooltip";
import { useSetModulePriceSplit } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { PriceSplitEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { AllocationRow } from "./price-split/allocation-row";
import { AllocationSummary } from "./price-split/allocation-summary";
import { toMinor } from "./price-split/money";
import { PriceSplitBar } from "./price-split/price-split-bar";
import { usePriceSplit } from "./price-split/use-price-split";

interface PriceSplitPanelProps {
	courseId: string;
	modules: ICourseModule[];
	coursePrice: string | number | null;
	onSaved?: () => void;
}

export function PriceSplitPanel({
	courseId,
	modules,
	coursePrice,
	onSaved,
}: PriceSplitPanelProps) {
	const split = usePriceSplit(modules, coursePrice);
	const mutation = useSetModulePriceSplit(courseId, onSaved);

	if (!modules.length) {
		return (
			<EmptyState
				className="flex-1"
				art={<PriceSplitEmptyArt />}
				title="No live classes to price yet"
			/>
		);
	}

	if (!split.hasTarget) {
		return (
			<Alert variant="warning">
				<AlertTitle>Set a course price first</AlertTitle>
				<AlertDescription>
					A settlement divides the course price across its live classes, so
					there's nothing to divide until this course has a price.
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4">
			<PriceSplitBar
				segments={modules.map((module) => ({
					id: module.id,
					label: module.title,
					minor: toMinor(split.prices[module.id] ?? "0"),
				}))}
				targetMinor={split.targetMinor}
			/>

			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-xs text-muted-foreground">
					Allocations must add up to the course price exactly.
				</p>
				<Button variant="outline" size="sm" onClick={split.distributeEvenly}>
					<WandSparklesIcon />
					Distribute evenly
				</Button>
			</div>

			<TooltipProvider delayDuration={150}>
				<div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
					{modules.map((module) => (
						<AllocationRow
							key={module.id}
							title={module.title}
							value={split.prices[module.id] ?? ""}
							targetMinor={split.targetMinor}
							diffMinor={split.diffMinor}
							onChange={(raw) => split.setPrice(module.id, raw)}
							onAbsorbRemainder={() => split.absorbRemainder(module.id)}
						/>
					))}
				</div>
			</TooltipProvider>

			<AllocationSummary
				targetMinor={split.targetMinor}
				allocatedMinor={split.allocatedMinor}
				diffMinor={split.diffMinor}
			/>

			<Button
				className="self-end"
				disabled={!split.isBalanced || mutation.isPending}
				onClick={() => mutation.mutate(split.toPayload())}
			>
				{mutation.isPending && <Spinner />}
				Save price split
			</Button>
		</div>
	);
}
