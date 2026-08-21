import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Calendar } from "#/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/components/ui/popover";
import { cn } from "#/lib/utils";

function parseDate(value?: string): Date | undefined {
	if (!value) return undefined;
	const date = parseISO(value);
	return Number.isNaN(date.getTime()) ? undefined : date;
}

function toISO(date: Date | undefined): string {
	return date ? format(date, "yyyy-MM-dd") : "";
}

interface DatePickerProps {
	value?: string;
	onChange: (value: string) => void;
	placeholder?: string;
	disabled?: boolean;
	id?: string;
	className?: string;
	disablePast?: boolean;
	disableFuture?: boolean;
	"aria-invalid"?: boolean;
	captionLayout?: "label" | "dropdown";
}

export function DatePicker({
	value,
	onChange,
	placeholder = "Pick a date",
	disabled,
	id,
	className,
	disablePast,
	disableFuture,
	"aria-invalid": ariaInvalid,
	captionLayout = "label",
}: DatePickerProps) {
	const selected = parseDate(value);
	const today = new Date(new Date().setHours(0, 0, 0, 0));

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					id={id}
					type="button"
					variant="outline"
					disabled={disabled}
					aria-invalid={ariaInvalid}
					className={cn("w-full justify-start font-normal", className)}
				>
					<CalendarIcon />
					{selected ? format(selected, "PPP") : placeholder}
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				<Calendar
					mode="single"
					selected={selected}
					onSelect={(date) => onChange(toISO(date))}
					disabled={
						disablePast
							? { before: today }
							: disableFuture
								? { after: today }
								: undefined
					}
					defaultMonth={selected}
					className="p-3"
					captionLayout={captionLayout}
				/>
			</PopoverContent>
		</Popover>
	);
}
