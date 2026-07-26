import { Link } from "@tanstack/react-router";
import { NotFoundArt } from "#/components/shared/empty-state-art";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import { useTranslation } from "#/lib/i18n";

interface NotFoundViewProps {
	title?: string;
	homeHref?: "/" | "/admin" | "/instructor";
	homeLabel?: string;
}

export function NotFoundView({
	title,
	homeHref = "/",
	homeLabel,
}: NotFoundViewProps) {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-[60vh] flex-1 items-center justify-center p-4">
			<EmptyState
				art={<NotFoundArt />}
				title={title ?? t("common.notFound")}
				action={
					<div className="flex gap-2">
						<Button variant="outline" onClick={() => window.history.back()}>
							{t("common.goBack")}
						</Button>
						<Button asChild>
							<Link to={homeHref}>{homeLabel ?? t("common.goHome")}</Link>
						</Button>
					</div>
				}
			/>
		</div>
	);
}
