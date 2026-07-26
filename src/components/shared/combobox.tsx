import { StudentItemContent } from "#/components/shared/student-item";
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
	image?: string | null;
	description?: string | null;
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
	const isPersonList = items.some((item) => item.image !== undefined);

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
					{(item: ComboboxOption) =>
						isPersonList ? (
							<ComboboxItem key={item.value} value={item} className="gap-2">
								<StudentItemContent
									name={item.label}
									email={item.description}
									image={item.image}
									avatarClassName="size-6"
								/>
							</ComboboxItem>
						) : (
							<ComboboxItem key={item.value} value={item}>
								{item.label}
							</ComboboxItem>
						)
					}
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
