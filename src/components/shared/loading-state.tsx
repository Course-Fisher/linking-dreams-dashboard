import type { ReactNode } from "react";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { useTranslation } from "#/lib/i18n";

interface LoadingStateProps {
	art?: ReactNode;
	text?: string;
}

export function LoadingState({ art, text }: LoadingStateProps) {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-50 w-full flex-1 flex-col items-center justify-center gap-2">
			<div className="hidden animate-pulse [animation-duration:1.8s] lg:block">
				{art ?? <LoadingArt className="w-28" />}
			</div>
			<p className="text-sm text-muted-foreground">
				{text ?? t("common.loading")}
			</p>
		</div>
	);
}
