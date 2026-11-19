import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { cn } from "#/lib/utils";
import type { IMatrixCellBase, IMatrixCellModule } from "../types";

export const ATTENDANCE_STYLE: Record<
	string,
	{ className: string; label: string }
> = {
	present: { className: "bg-success", label: "Present" },
	late: { className: "bg-warning", label: "Late" },
	absent: { className: "bg-destructive", label: "Absent" },
};

const NOT_MARKED = {
	className: "bg-muted-foreground/25",
	label: "Not marked",
};
const NO_ACCESS = {
	className: "border border-dashed border-border bg-transparent",
	label: "Not purchased",
};

function cellStyle(cell: IMatrixCellBase) {
	if (cell.access === "none") return NO_ACCESS;
	if (!cell.attendance) return NOT_MARKED;
	return ATTENDANCE_STYLE[cell.attendance] ?? NOT_MARKED;
}

function cellDescription(cell: IMatrixCellBase, module: IMatrixCellModule) {
	const { label } = cellStyle(cell);
	const payment =
		cell.access === "none"
			? "not purchased"
			: cell.access === "course"
				? "included in full course"
				: `bought separately${cell.pricePaid ? ` for ${cell.pricePaid}` : ""}`;
	return `${module.title}, ${label}, ${payment}${cell.isRefunded ? ", refunded" : ""}`;
}

const SIZE = {
	md: { cell: "size-7", dot: "size-1.5" },
	sm: { cell: "size-5", dot: "size-1" },
} as const;

export function MatrixCell({
	cell,
	module,
	labelPrefix,
	size = "md",
	focusable = true,
}: {
	cell: IMatrixCellBase;
	module: IMatrixCellModule;
	labelPrefix?: string;
	size?: keyof typeof SIZE;
	focusable?: boolean;
}) {
	const { className } = cellStyle(cell);
	const description = cellDescription(cell, module);
	const dims = SIZE[size];

	return (
		<Tooltip>
			<TooltipTrigger
				{...(focusable ? {} : { tabIndex: -1 })}
				className={cn(
					"relative block rounded-xs transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
					dims.cell,
					className,
				)}
				aria-label={
					labelPrefix ? `${labelPrefix}: ${description}` : description
				}
			>
				{cell.access === "module" && (
					<span
						aria-hidden
						className={cn(
							"absolute -top-px -right-px rounded-full bg-foreground ring-1 ring-card",
							dims.dot,
						)}
					/>
				)}
				{cell.isRefunded && (
					<span
						aria-hidden
						className="absolute inset-0 rounded-xs bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,var(--color-card)_2px,var(--color-card)_4px)]"
					/>
				)}
			</TooltipTrigger>
			<TooltipContent>{description}</TooltipContent>
		</Tooltip>
	);
}

function LegendSwatch({
	className,
	label,
}: {
	className: string;
	label: string;
}) {
	return (
		<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
			<span className={cn("size-3 shrink-0 rounded-xs", className)} />
			{label}
		</span>
	);
}

export function MatrixLegend({ className }: { className?: string }) {
	return (
		<div
			className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}
		>
			<LegendSwatch className="bg-success" label="Present" />
			<LegendSwatch className="bg-warning" label="Late" />
			<LegendSwatch className="bg-destructive" label="Absent" />
			<LegendSwatch className="bg-muted-foreground/25" label="Not marked" />
			<LegendSwatch
				className="border border-dashed border-border"
				label="Not purchased"
			/>
			<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
				<span className="relative size-3 shrink-0 rounded-xs bg-muted-foreground/25">
					<span className="absolute -top-px -right-px size-1.5 rounded-full bg-foreground ring-1 ring-card" />
				</span>
				Bought separately
			</span>
		</div>
	);
}
