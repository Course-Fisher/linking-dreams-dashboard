import { format, isSameYear, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";

import { Button } from "#/components/ui/button";
import { Calendar } from "#/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/components/ui/popover";
import { useIsMobile } from "#/hooks/use-mobile";
import { cn } from "#/lib/utils";

interface DateRangePickerProps {
	from?: string;
	to?: string;
	onChange: (range: { from?: string; to?: string }) => void;
	className?: string;
	placeholder?: string;
}

function parseDate(value?: string): Date | undefined {
	if (!value) return undefined;
	const date = parseISO(value);
	return Number.isNaN(date.getTime()) ? undefined : date;
}

function toISO(date?: Date): string | undefined {
	return date ? format(date, "yyyy-MM-dd") : undefined;
}

function formatLabel(from?: Date, to?: Date): string | null {
	if (from && to) {
		const start = isSameYear(from, to)
			? format(from, "MMM d")
			: format(from, "MMM d, yyyy");
		return `${start} - ${format(to, "MMM d, yyyy")}`;
	}
	if (from) return `From ${format(from, "MMM d, yyyy")}`;
	if (to) return `Until ${format(to, "MMM d, yyyy")}`;
	return null;
}

export function DateRangePicker({
	from,
	to,
	onChange,
	className,
	placeholder = "All time",
}: DateRangePickerProps) {
	const [open, setOpen] = useState(false);
	const isMobile = useIsMobile();

	const fromDate = parseDate(from);
	const toDate = parseDate(to);
	const selected: DateRange | undefined = fromDate
		? { from: fromDate, to: toDate }
		: undefined;

	const label = formatLabel(fromDate, toDate);
	const hasRange = Boolean(from || to);

	function handleSelect(range: DateRange | undefined) {
		onChange({ from: toISO(range?.from), to: toISO(range?.to) });
		if (range?.from && range.to) setOpen(false);
	}

	function handleClear() {
		onChange({});
		setOpen(false);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					aria-label={label ? `Date range: ${label}` : "Select date range"}
					className={cn("justify-start font-normal", className)}
				>
					<CalendarIcon />
					<span className={cn(!label && "text-muted-foreground")}>
						{label ?? placeholder}
					</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				<Calendar
					mode="range"
					numberOfMonths={isMobile ? 1 : 2}
					defaultMonth={fromDate}
					selected={selected}
					onSelect={handleSelect}
					autoFocus
					className="p-3"
				/>
				{hasRange && (
					<div className="flex justify-end border-t bg-card p-3">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={handleClear}
						>
							Clear
						</Button>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}
