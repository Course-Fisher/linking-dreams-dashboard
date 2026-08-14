import { useId, useState } from "react";
import { SearchInput } from "#/components/shared/search-input";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

export type ScopeOption<T extends string | number> = {
	value: T;
	label: string;
	hint?: string;
};

interface ScopePickerProps<T extends string | number> {
	label: string;
	options: ScopeOption<T>[];
	value: T[];
	onChange: (next: T[]) => void;
	emptyText: string;
	isLoading?: boolean;
	search?: string;
	onSearchChange?: (search: string) => void;
}

export function ScopePicker<T extends string | number>({
	label,
	options,
	value,
	onChange,
	emptyText,
	isLoading,
	search,
	onSearchChange,
}: ScopePickerProps<T>) {
	const idPrefix = useId();
	const isServerSearched = onSearchChange !== undefined;
	const [localSearch, setLocalSearch] = useState("");

	const term = (isServerSearched ? (search ?? "") : localSearch)
		.trim()
		.toLowerCase();
	const filtered =
		isServerSearched || !term
			? options
			: options.filter(
					(option) =>
						option.label.toLowerCase().includes(term) ||
						option.hint?.toLowerCase().includes(term),
				);

	const toggle = (optionValue: T, checked: boolean) =>
		onChange(
			checked
				? [...value, optionValue]
				: value.filter((v) => v !== optionValue),
		);

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center justify-between gap-2">
				<FieldLabel className="text-xs font-medium text-muted-foreground">
					{label}
					{value.length > 0 && ` · ${value.length} selected`}
				</FieldLabel>
				{value.length > 0 && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="h-6 px-2 text-xs"
						onClick={() => onChange([])}
					>
						Clear
					</Button>
				)}
			</div>

			{(isServerSearched || options.length > 6) && (
				<SearchInput
					onSearch={onSearchChange ?? setLocalSearch}
					placeholder={`Search ${label.toLowerCase()}`}
				/>
			)}

			{filtered.length === 0 ? (
				<p className="rounded-md border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
					{isLoading ? "Loading…" : emptyText}
				</p>
			) : (
				<ScrollArea className="h-56">
					<div className="flex flex-col gap-2 pr-3">
						{filtered.map((option) => {
							const id = `${idPrefix}-${option.value}`;
							const checked = value.includes(option.value);
							return (
								<FieldLabel
									key={option.value}
									htmlFor={id}
									className={cn(
										"cursor-pointer",
										checked &&
											"border-primary/40 bg-primary/5 dark:bg-primary/10",
									)}
								>
									<Field orientation="horizontal">
										<FieldContent className="min-w-0">
											<FieldTitle className="w-full">
												<span className="truncate">{option.label}</span>
											</FieldTitle>
											{option.hint && (
												<FieldDescription className="truncate">
													{option.hint}
												</FieldDescription>
											)}
										</FieldContent>
										<Checkbox
											id={id}
											checked={checked}
											onCheckedChange={(next) =>
												toggle(option.value, next === true)
											}
										/>
									</Field>
								</FieldLabel>
							);
						})}
					</div>
				</ScrollArea>
			)}
		</div>
	);
}
