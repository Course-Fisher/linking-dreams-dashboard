import type { ReactNode } from "react";
import { ErrorArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { useTranslation } from "#/lib/i18n";

interface ErrorStateProps {
	art?: ReactNode;
	text?: string;
	reset?: () => void;
}

export function ErrorState({ art, text, reset }: ErrorStateProps) {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-50 w-full flex-1 flex-col items-center justify-center gap-2">
			{art ?? <ErrorArt className="w-28" />}
			<p className="text-sm text-muted-foreground">{text ?? t("common.error")}</p>
			{reset && (
				<Button variant="outline" size="sm" onClick={reset} className="mt-2">
					{t("common.tryAgain")}
				</Button>
			)}
		</div>
	);
}
