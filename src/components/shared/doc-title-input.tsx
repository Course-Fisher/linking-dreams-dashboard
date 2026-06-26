import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "#/components/ui/combobox";

const DOC_PRESETS = [
	"Citizenship Certificate",
	"Degree Certificate",
	"Academic Transcript",
	"Experience Letter",
	"Professional Certificate",
	"Resume / CV",
	"Portfolio",
	"Birth Certificate",
	"Recommendation Letter",
	"License / Permit",
];

interface DocTitleInputProps {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	className?: string;
}

export function DocTitleInput({
	value,
	onChange,
	placeholder = "Label this document",
	className,
}: DocTitleInputProps) {
	return (
		<Combobox
			inputValue={value}
			onValueChange={(v) => {
				if (v) onChange(String(v));
			}}
		>
			<ComboboxInput
				placeholder={placeholder}
				showClear={false}
				className={className}
				onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
					onChange(e.target.value)
				}
			/>
			<ComboboxContent>
				<ComboboxList>
					{DOC_PRESETS.map((preset) => (
						<ComboboxItem key={preset} value={preset}>
							{preset}
						</ComboboxItem>
					))}
					<ComboboxEmpty>Type to use a custom name</ComboboxEmpty>
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}
