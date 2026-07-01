import { SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";

interface SearchInputProps {
	defaultValue?: string;
	onSearch: (value: string) => void;
	placeholder?: string;
	delay?: number;
	className?: string;
}

export function SearchInput({
	defaultValue = "",
	onSearch,
	placeholder = "Search...",
	delay = 300,
	className,
}: SearchInputProps) {
	const [value, setValue] = useState(defaultValue);
	const debouncedSearch = useDebouncedCallback(onSearch, delay);

	return (
		<InputGroup className={className}>
			<InputGroupAddon>
				<SearchIcon />
			</InputGroupAddon>
			<InputGroupInput
				placeholder={placeholder}
				value={value}
				onChange={(e) => {
					setValue(e.target.value);
					debouncedSearch(e.target.value);
				}}
			/>
			{value && (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						variant="ghost"
						size="icon-xs"
						onClick={() => {
							setValue("");
							debouncedSearch.cancel();
							onSearch("");
						}}
					>
						<XIcon />
					</InputGroupButton>
				</InputGroupAddon>
			)}
		</InputGroup>
	);
}
