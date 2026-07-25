import { TrendingUpIcon } from "lucide-react";
import { useId, useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { EmptyState } from "#/components/shared/empty-state";
import { ProgressEmptyArt } from "#/components/shared/empty-state-art";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import { usePrefersReducedMotion } from "#/hooks/use-prefers-reduced-motion";
import { formatDate } from "#/lib/date";
import type { IEnrollmentTimelineModule } from "../types";

const config = {
	value: { label: "Modules completed", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function ModuleProgressChart({
	modules,
}: {
	modules: IEnrollmentTimelineModule[];
}) {
	const reduced = usePrefersReducedMotion();
	const gradientId = useId();

	const data = useMemo(() => {
		const completions = modules
			.filter(
				(m): m is IEnrollmentTimelineModule & { completedAt: string } =>
					m.isCompleted && !!m.completedAt,
			)
			.sort((a, b) => a.completedAt.localeCompare(b.completedAt));

		return completions.map((m, i) => ({
			label: formatDate(m.completedAt),
			value: i + 1,
		}));
	}, [modules]);

	const total = modules.length;
	const completed = data.length;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<TrendingUpIcon className="size-4 text-muted-foreground" />
					Progress, {completed}/{total} modules completed
				</CardTitle>
			</CardHeader>
			<CardContent>
				{data.length === 0 ? (
					<EmptyState
						className="py-8"
						art={<ProgressEmptyArt className="w-32" />}
						title="No completions yet, it'll appear here as modules are finished."
					/>
				) : (
					<ChartContainer
						config={config}
						className="aspect-auto h-48 w-full"
						role="img"
						aria-label={`${completed} of ${total} modules completed`}
					>
						<AreaChart data={data} margin={{ left: 12, right: 12, top: 8 }}>
							<defs>
								<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
									<stop
										offset="5%"
										stopColor="var(--color-value)"
										stopOpacity={0.35}
									/>
									<stop
										offset="95%"
										stopColor="var(--color-value)"
										stopOpacity={0}
									/>
								</linearGradient>
							</defs>
							<CartesianGrid vertical={false} strokeDasharray="3 3" />
							<XAxis
								dataKey="label"
								tickLine={false}
								axisLine={false}
								tickMargin={8}
								minTickGap={32}
							/>
							<ChartTooltip
								content={<ChartTooltipContent className="w-40" />}
							/>
							<Area
								dataKey="value"
								type="stepAfter"
								stroke="var(--color-value)"
								strokeWidth={2}
								fill={`url(#${gradientId})`}
								dot={false}
								isAnimationActive={!reduced}
								animationDuration={800}
							/>
						</AreaChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
