import {
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { useTranslation } from "#/lib/i18n";

export function SessionVerifyingState() {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-svh flex-col">
			<LoadingState
				art={
					<FeatureLoadingArt
						glyph={featureGlyphs.session}
						label={t("session.verifying")}
					/>
				}
				text={t("session.verifyingLong")}
			/>
		</div>
	);
}
