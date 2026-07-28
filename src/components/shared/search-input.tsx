import { SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { useTranslation } from "#/lib/i18n";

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
	placeholder,
	delay = 300,
	className,
}: SearchInputProps) {
	const { t } = useTranslation();
	const [value, setValue] = useState(defaultValue);
	const debouncedSearch = useDebouncedCallback(onSearch, delay);

	return (
		<InputGroup className={className}>
			<InputGroupAddon>
				<SearchIcon />
			</InputGroupAddon>
			<InputGroupInput
				type="search"
				placeholder={placeholder ?? t("common.search")}
				aria-label={placeholder ?? t("common.search")}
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
						aria-label={t("common.clearSearch")}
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
