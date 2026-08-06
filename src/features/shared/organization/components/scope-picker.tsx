import { useId, useState } from "react";
import { SearchInput } from "#/components/shared/search-input";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
import { Item, ItemGroup } from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";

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

			<ScrollArea className="h-40 rounded-md border">
				{filtered.length === 0 ? (
					<p className="px-3 py-6 text-center text-sm text-muted-foreground">
						{isLoading ? "Loading…" : emptyText}
					</p>
				) : (
					<ItemGroup className="p-1">
						{filtered.map((option) => {
							const id = `${idPrefix}-${option.value}`;
							return (
								<Item key={option.value} size="sm" className="gap-2.5 py-1.5">
									<Checkbox
										id={id}
										checked={value.includes(option.value)}
										onCheckedChange={(checked) =>
											toggle(option.value, checked === true)
										}
									/>
									<label
										htmlFor={id}
										className="flex min-w-0 flex-1 cursor-pointer flex-col"
									>
										<span className="truncate text-sm">{option.label}</span>
										{option.hint && (
											<span className="truncate text-xs text-muted-foreground">
												{option.hint}
											</span>
										)}
									</label>
								</Item>
							);
						})}
					</ItemGroup>
				)}
			</ScrollArea>
		</div>
	);
}
