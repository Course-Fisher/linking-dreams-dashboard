import { CheckIcon, RotateCcwIcon, SlidersHorizontalIcon } from "lucide-react";
import { useId } from "react";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldGroup,
	FieldLabel,
	FieldSeparator,
	FieldSet,
	FieldTitle,
} from "#/components/ui/field";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";
import { Switch } from "#/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import { cn } from "#/lib/utils";
import {
	ACCENT_OPTIONS,
	CONTENT_WIDTH_OPTIONS,
	DENSITY_OPTIONS,
	FONT_SCALE_OPTIONS,
	RADIUS_OPTIONS,
} from "../constants";
import { useUiPreferences } from "../provider";
import type { IUiPreferences } from "../types";

interface ChoiceFieldProps<T extends string> {
	label: string;
	description?: string;
	options: { value: T; label: string }[];
	value: T;
	onChange: (value: T) => void;
}

function ChoiceField<T extends string>({
	label,
	description,
	options,
	value,
	onChange,
}: ChoiceFieldProps<T>) {
	const labelId = useId();

	return (
		<Field>
			<FieldContent>
				<FieldTitle id={labelId}>{label}</FieldTitle>
				{description && <FieldDescription>{description}</FieldDescription>}
			</FieldContent>
			<ToggleGroup
				type="single"
				variant="outline"
				size="sm"
				aria-labelledby={labelId}
				value={value}
				onValueChange={(next) => next && onChange(next as T)}
				className="flex-wrap"
			>
				{options.map((option) => (
					<ToggleGroupItem key={option.value} value={option.value}>
						{option.label}
					</ToggleGroupItem>
				))}
			</ToggleGroup>
		</Field>
	);
}

export function CustomiseSheet() {
	const { preferences, setPreference, reset, isDefault } = useUiPreferences();
	const accentLabelId = useId();
	const motionId = useId();

	const set = <K extends keyof IUiPreferences>(
		key: K,
		value: IUiPreferences[K],
	) => setPreference(key, value);

	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Customise appearance"
				>
					<SlidersHorizontalIcon />
				</Button>
			</SheetTrigger>
			<SheetContent className="w-full overflow-y-auto sm:max-w-sm">
				<SheetHeader>
					<SheetTitle>Customise appearance</SheetTitle>
					<SheetDescription>
						These settings apply to your account on every device.
					</SheetDescription>
				</SheetHeader>

				<FieldSet className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
					<FieldGroup>
						<ChoiceField
							label="Text size"
							description="Base size everything else scales from."
							options={FONT_SCALE_OPTIONS}
							value={preferences.fontScale}
							onChange={(value) => set("fontScale", value)}
						/>

						<FieldSeparator />

						<ChoiceField
							label="Density"
							description="How much breathing room controls get."
							options={DENSITY_OPTIONS}
							value={preferences.density}
							onChange={(value) => set("density", value)}
						/>

						<FieldSeparator />

						<ChoiceField
							label="Corners"
							options={RADIUS_OPTIONS}
							value={preferences.radius}
							onChange={(value) => set("radius", value)}
						/>

						<FieldSeparator />

						<Field>
							<FieldContent>
								<FieldTitle id={accentLabelId}>Accent colour</FieldTitle>
								<FieldDescription>
									Each option is contrast-checked for light and dark.
								</FieldDescription>
							</FieldContent>
							<ToggleGroup
								type="single"
								aria-labelledby={accentLabelId}
								value={preferences.accent}
								onValueChange={(next) =>
									next && set("accent", next as IUiPreferences["accent"])
								}
								className="flex-wrap"
							>
								{ACCENT_OPTIONS.map((option) => (
									<ToggleGroupItem
										key={option.value}
										value={option.value}
										aria-label={option.label}
										title={option.label}
										style={{ backgroundColor: option.swatch }}
										className={cn(
											"size-8 rounded-full border-2 transition-transform",
											preferences.accent === option.value
												? "border-foreground scale-105"
												: "border-transparent hover:scale-105",
										)}
									>
										{preferences.accent === option.value && (
											<CheckIcon className="text-primary-foreground" />
										)}
									</ToggleGroupItem>
								))}
							</ToggleGroup>
						</Field>

						<FieldSeparator />

						<ChoiceField
							label="Content width"
							description="How wide pages stretch on large screens."
							options={CONTENT_WIDTH_OPTIONS}
							value={preferences.contentWidth}
							onChange={(value) => set("contentWidth", value)}
						/>

						<FieldSeparator />

						<Field orientation="horizontal">
							<FieldContent>
								<FieldLabel htmlFor={motionId}>Reduce motion</FieldLabel>
								<FieldDescription>
									Turn off animations and transitions.
								</FieldDescription>
							</FieldContent>
							<Switch
								id={motionId}
								checked={preferences.reducedMotion}
								onCheckedChange={(checked) => set("reducedMotion", checked)}
							/>
						</Field>

						<FieldSeparator />

						<Button
							variant="outline"
							size="sm"
							onClick={reset}
							disabled={isDefault}
						>
							<RotateCcwIcon data-icon="inline-start" />
							Reset to defaults
						</Button>
					</FieldGroup>
				</FieldSet>
			</SheetContent>
		</Sheet>
	);
}
