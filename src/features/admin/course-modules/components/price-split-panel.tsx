"use client";

import { SplitIcon, WandSparklesIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Spinner } from "#/components/ui/spinner";
import { TooltipProvider } from "#/components/ui/tooltip";
import { useSetModulePriceSplit } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { AllocationRow } from "./price-split/allocation-row";
import { AllocationSummary } from "./price-split/allocation-summary";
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
			<Empty className="border border-dashed py-8">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<SplitIcon />
					</EmptyMedia>
					<EmptyTitle>No live classes to price yet</EmptyTitle>
				</EmptyHeader>
			</Empty>
		);
	}

	if (!split.hasTarget) {
		return (
			<Alert variant="warning">
				<SplitIcon />
				<AlertTitle>Set a course price first</AlertTitle>
				<AlertDescription>
					A split divides the course price across its live classes, so there's
					nothing to divide until this course has a price.
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<div className="flex flex-col gap-4">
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
				<div className="flex flex-col gap-1.5">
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
