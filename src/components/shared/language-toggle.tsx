import { CheckIcon, LanguagesIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { LOCALE_LABELS, LOCALES, useTranslation } from "#/lib/i18n";

export function LanguageToggle() {
	const { locale, setLocale, t } = useTranslation();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={t("common.language")}
				>
					<LanguagesIcon />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{LOCALES.map((value) => (
					<DropdownMenuItem
						key={value}
						onClick={() => setLocale(value)}
						aria-current={value === locale ? "true" : undefined}
						className="justify-between gap-6"
					>
						{LOCALE_LABELS[value]}
						{value === locale && <CheckIcon className="size-4" />}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
