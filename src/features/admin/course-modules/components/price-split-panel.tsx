"use client";

import { useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Item } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { useSetModulePriceSplit } from "#/features/shared/course-modules/mutations";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

const EPSILON = 0.01;

interface PriceSplitPanelProps {
	courseId: string;
	modules: ICourseModule[];
	coursePrice: number;
	onSaved?: () => void;
}

export function PriceSplitPanel({
	courseId,
	modules,
	coursePrice,
	onSaved,
}: PriceSplitPanelProps) {
	const [prices, setPrices] = useState<Record<string, string>>(() =>
		Object.fromEntries(modules.map((m) => [m.id, m.price ?? "0"])),
	);
	const mutation = useSetModulePriceSplit(courseId, onSaved);

	const total = useMemo(
		() => Object.values(prices).reduce((sum, v) => sum + (Number(v) || 0), 0),
		[prices],
	);
	const diff = total - coursePrice;
	const isBalanced = Math.abs(diff) < EPSILON;

	function handleSave() {
		mutation.mutate(
			modules.map((m) => ({
				moduleId: Number(m.id),
				price: Number(prices[m.id]) || 0,
			})),
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-2">
				{modules.map((module) => (
					<div
						key={module.id}
						className="flex items-center justify-between gap-4"
					>
						<span className="min-w-0 flex-1 truncate text-sm font-medium">
							{module.title}
						</span>
						<Input
							type="number"
							min={0}
							step="0.01"
							className="w-32"
							value={prices[module.id] ?? "0"}
							onChange={(e) =>
								setPrices((prev) => ({ ...prev, [module.id]: e.target.value }))
							}
						/>
					</div>
				))}
			</div>

			<Item variant="muted" className="justify-between border-border">
				<span className="text-sm text-muted-foreground">
					Course price: {formatMoney(coursePrice)}
				</span>
				<span
					className={cn(
						"text-sm font-semibold tabular-nums",
						isBalanced ? "text-success" : "text-destructive",
					)}
				>
					Allocated: {formatMoney(total)}
					{!isBalanced &&
						(diff > 0
							? ` (${formatMoney(diff)} over)`
							: ` (${formatMoney(-diff)} short)`)}
				</span>
			</Item>

			<Button
				className="self-end"
				disabled={!isBalanced || mutation.isPending}
				onClick={handleSave}
			>
				{mutation.isPending && <Spinner />}
				Save price split
			</Button>
		</div>
	);
}
