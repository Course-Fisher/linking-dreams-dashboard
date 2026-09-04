import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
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
	value?: string;
	onSearch: (value: string) => void;
	placeholder?: string;
	delay?: number;
	className?: string;
}

export function SearchInput({
	defaultValue = "",
	value: controlledValue,
	onSearch,
	placeholder,
	delay = 300,
	className,
}: SearchInputProps) {
	const { t } = useTranslation();
	const [value, setValue] = useState(controlledValue ?? defaultValue);
	const debouncedSearch = useDebouncedCallback(onSearch, delay);

	useEffect(() => {
		if (controlledValue !== undefined) setValue(controlledValue);
	}, [controlledValue]);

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
