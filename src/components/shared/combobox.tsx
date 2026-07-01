import {
	Combobox as ComboboxPrimitive,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "#/components/ui/combobox";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

interface ComboboxOption {
	label: string;
	value: string;
}

interface ComboboxProps {
	items: ComboboxOption[];
	value?: string;
	onSelect: (value: string) => void;
	placeholder?: string;
	emptyText?: string;
	isLoading?: boolean;
	className?: string;
}

export function Combobox({
	items,
	value,
	onSelect,
	placeholder = "Select item...",
	emptyText = "No results found.",
	isLoading,
	className,
}: ComboboxProps) {
	const selected = items.find((item) => item.value === value) ?? null;

	return (
		<ComboboxPrimitive
			items={items}
			value={selected}
			onValueChange={(item) => onSelect(item?.value ?? "")}
			itemToStringLabel={(item) => item?.label ?? ""}
			autoHighlight
		>
			<ComboboxInput
				placeholder={placeholder}
				showClear
				className={cn("w-full", className)}
			/>
			<ComboboxContent>
				<ComboboxList>
					{(item: ComboboxOption) => (
						<ComboboxItem key={item.value} value={item}>
							{item.label}
						</ComboboxItem>
					)}
				</ComboboxList>
				{isLoading ? (
					<div className="flex items-center justify-center py-4">
						<Spinner className="size-4" />
					</div>
				) : (
					<ComboboxEmpty>{emptyText}</ComboboxEmpty>
				)}
			</ComboboxContent>
		</ComboboxPrimitive>
	);
}
