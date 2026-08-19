import {
	Combobox as ComboboxPrimitive,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
} from "#/components/ui/combobox";
import { cn } from "#/lib/utils";

export interface GroupedComboboxOption {
	value: string;
	label: string;
}

export interface ComboboxOptionGroup {
	value: string;
	label: string;
	items: GroupedComboboxOption[];
}

interface GroupedComboboxProps {
	groups: ComboboxOptionGroup[];
	value?: string;
	onSelect: (value: string) => void;
	placeholder?: string;
	emptyText?: string;
	className?: string;
}

export function GroupedCombobox({
	groups,
	value,
	onSelect,
	placeholder = "Select item...",
	emptyText = "No results found.",
	className,
}: GroupedComboboxProps) {
	const selected =
		groups.flatMap((group) => group.items).find((item) => item.value === value) ??
		null;

	return (
		<ComboboxPrimitive
			items={groups}
			value={selected}
			onValueChange={(item: GroupedComboboxOption | null) =>
				onSelect(item?.value ?? "")
			}
			itemToStringLabel={(item: GroupedComboboxOption) => item?.label ?? ""}
			autoHighlight
		>
			<ComboboxInput
				placeholder={placeholder}
				showClear
				className={cn("w-full", className)}
			/>
			<ComboboxContent>
				<ComboboxEmpty>{emptyText}</ComboboxEmpty>
				<ComboboxList>
					{(group: ComboboxOptionGroup, index: number) => (
						<>
							{index > 0 && <ComboboxSeparator />}
							<ComboboxGroup key={group.value} items={group.items}>
								<ComboboxLabel>{group.label}</ComboboxLabel>
								<ComboboxCollection>
									{(item: GroupedComboboxOption) => (
										<ComboboxItem
											key={item.value}
											value={item}
											className="min-w-0"
										>
											<span className="min-w-0 flex-1 truncate">
												{item.label}
											</span>
										</ComboboxItem>
									)}
								</ComboboxCollection>
							</ComboboxGroup>
						</>
					)}
				</ComboboxList>
			</ComboboxContent>
		</ComboboxPrimitive>
	);
}
