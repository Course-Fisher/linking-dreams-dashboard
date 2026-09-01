import { LoadingState } from "#/components/shared/loading-state";
import { useTranslation } from "#/lib/i18n";

export function SessionVerifyingState() {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-svh flex-col">
			<LoadingState text={t("session.verifyingLong")} />
		</div>
	);
}
