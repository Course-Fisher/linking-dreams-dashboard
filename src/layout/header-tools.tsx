import { SettingsIcon } from "lucide-react";
import { ModeToggle } from "#/components/mode-toggle";
import { LanguageToggle } from "#/components/shared/language-toggle";
import { Button } from "#/components/ui/button";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import { CustomiseSheet } from "#/features/shared/ui-preferences/components/customise-sheet";
import { CommandPalette } from "#/layout/command-palette";
import { NotificationBell } from "#/layout/notification-bell";
import { useTranslation } from "#/lib/i18n";

export function HeaderTools({
	userRole,
}: {
	userRole: "admin" | "instructor";
}) {
	const { t } = useTranslation();

	return (
		<div data-tour="header-tools" className="flex items-center gap-1 sm:gap-2">
			<CommandPalette userRole={userRole} />

			<div className="md:hidden">
				<Drawer>
					<DrawerTrigger asChild>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={t("nav.settings")}
						>
							<SettingsIcon />
						</Button>
					</DrawerTrigger>
					<DrawerContent>
						<DrawerHeader className="text-left">
							<DrawerTitle>{t("nav.settings")}</DrawerTitle>
							<DrawerDescription className="sr-only">
								{`${t("common.language")} · ${t("common.toggleTheme")}`}
							</DrawerDescription>
						</DrawerHeader>
						<div className="flex flex-col gap-1 px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
							<div className="flex items-center justify-between gap-4 rounded-lg border p-3">
								<span className="text-sm font-medium">
									{t("common.language")}
								</span>
								<LanguageToggle />
							</div>
							<div className="flex items-center justify-between gap-4 rounded-lg border p-3">
								<span className="text-sm font-medium">
									{t("common.toggleTheme")}
								</span>
								<ModeToggle />
							</div>
							<div className="flex items-center justify-between gap-4 rounded-lg border p-3">
								<span className="text-sm font-medium">Appearance</span>
								<CustomiseSheet />
							</div>
						</div>
					</DrawerContent>
				</Drawer>
			</div>

			<div className="hidden items-center gap-1 sm:gap-2 md:flex">
				<LanguageToggle />
				<ModeToggle />
				<CustomiseSheet />
			</div>

			<NotificationBell userRole={userRole} />
		</div>
	);
}
