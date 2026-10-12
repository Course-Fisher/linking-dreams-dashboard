import { StudentItemContent } from "#/components/shared/student-item";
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
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

interface ComboboxOption {
	label: string;
	value: string;
	image?: string | null;
	description?: string | null;
}

interface ComboboxOptionGroup {
	value: string;
	label: string;
	items: ComboboxOption[];
}

interface ComboboxProps {
	items?: ComboboxOption[];
	groups?: ComboboxOptionGroup[];
	value?: string;
	onSelect: (value: string) => void;
	placeholder?: string;
	emptyText?: string;
	isLoading?: boolean;
	className?: string;
	onSearchChange?: (query: string) => void;
}

function ComboboxOptionRow({
	item,
	isPersonList,
}: {
	item: ComboboxOption;
	isPersonList: boolean;
}) {
	if (isPersonList) {
		return (
			<ComboboxItem value={item} className="gap-2">
				<StudentItemContent
					name={item.label}
					email={item.description}
					image={item.image}
					avatarClassName="size-6"
				/>
			</ComboboxItem>
		);
	}
	return (
		<ComboboxItem value={item} className="min-w-0">
			<span className="min-w-0 flex-1 truncate">{item.label}</span>
		</ComboboxItem>
	);
}

export function Combobox({
	items,
	groups,
	value,
	onSelect,
	placeholder = "Select item...",
	emptyText = "No results found.",
	isLoading,
	className,
	onSearchChange,
}: ComboboxProps) {
	const flatItems = groups ? groups.flatMap((group) => group.items) : (items ?? []);
	const selected = flatItems.find((item) => item.value === value) ?? null;
	const isPersonList = flatItems.some((item) => item.image !== undefined);

	return (
		<ComboboxPrimitive
			items={groups ?? items}
			value={selected}
			onValueChange={(item: ComboboxOption | null) => onSelect(item?.value ?? "")}
			itemToStringLabel={(item: ComboboxOption) => item?.label ?? ""}
			autoHighlight
			{...(onSearchChange
				? {
						filter: null,
						onInputValueChange: (query: string) => onSearchChange(query),
					}
				: {})}
		>
			<ComboboxInput
				placeholder={placeholder}
				showClear
				className={cn("w-full", className)}
			/>
			<ComboboxContent>
				<ComboboxList>
					{groups
						? (group: ComboboxOptionGroup, index: number) => (
								<>
									{index > 0 && <ComboboxSeparator />}
									<ComboboxGroup key={group.value} items={group.items}>
										<ComboboxLabel>{group.label}</ComboboxLabel>
										<ComboboxCollection>
											{(item: ComboboxOption) => (
												<ComboboxOptionRow
													key={item.value}
													item={item}
													isPersonList={isPersonList}
												/>
											)}
										</ComboboxCollection>
									</ComboboxGroup>
								</>
							)
						: (item: ComboboxOption) => (
								<ComboboxOptionRow
									key={item.value}
									item={item}
									isPersonList={isPersonList}
								/>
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
