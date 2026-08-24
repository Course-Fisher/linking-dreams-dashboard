import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";

interface SelectFilterProps {
	value: string;
	onValueChange: (value: string) => void;
	placeholder?: string;
	className?: string;
	items?: { value: string; label: string }[];
	groups?: { label: string; items: { value: string; label: string }[] }[];
}

export function SelectFilter({
	value,
	onValueChange,
	placeholder,
	className = "w-full sm:w-45",
	items = [],
	groups,
}: SelectFilterProps) {
	return (
		<Select value={value} onValueChange={onValueChange}>
			<SelectTrigger className={className}>
				<SelectValue placeholder={placeholder} />
			</SelectTrigger>
			<SelectContent>
				{items.length > 0 && (
					<>
						{items.map((item) => (
							<SelectItem key={item.value} value={item.value}>
								<span className="min-w-0 flex-1 truncate">{item.label}</span>
							</SelectItem>
						))}
						{groups && groups.length > 0 && <SelectSeparator />}
					</>
				)}
				{groups?.map((group) => (
					<SelectGroup key={group.label}>
						<SelectLabel>{group.label}</SelectLabel>
						{group.items.map((item) => (
							<SelectItem key={item.value} value={item.value}>
								<span className="min-w-0 flex-1 truncate">{item.label}</span>
							</SelectItem>
						))}
					</SelectGroup>
				))}
			</SelectContent>
		</Select>
	);
}
