import { LanguagesIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import {
	getLocalesOptions,
	LOCALE_LABELS,
	useTranslation,
} from "#/lib/i18n";

export function LanguageToggle() {
	const { locale, setLocale, t } = useTranslation();
	const { data: locales = [] } = useQuery(getLocalesOptions());

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon-sm" aria-label={t("common.language", "Language")}>
					<LanguagesIcon />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{locales.map((value) => (
					<DropdownMenuItem
						key={value}
						onClick={() => setLocale(value)}
						aria-current={value === locale ? "true" : undefined}
						className={value === locale ? "bg-accent" : undefined}
					>
						{LOCALE_LABELS[value] ?? value}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
