import { useEffect } from "react";
import { useTutorialPreferenceStore } from "./preference-store";
import { useTutorialStore } from "./store";

/**
 * Auto-opens a role's tour the first time it becomes viewable. Runs only on the
 * client (inside an effect), and defers a beat so the sidebar/dashboard the
 * tour points at are mounted before the first spotlight is measured.
 *
 * @param id      Tour id, e.g. "admin" | "instructor".
 * @param enabled Gate — start only once the dashboard is actually accessible
 *                (session verified, org/onboarding checks passed).
 */
export function useTourAutostart(id: string, enabled: boolean) {
	const startIfUnseen = useTutorialStore((s) => s.startIfUnseen);
	const tourEnabled = useTutorialPreferenceStore((s) => s.tourEnabled);

	useEffect(() => {
		if (!enabled || !tourEnabled) return;
		const t = setTimeout(() => startIfUnseen(id), 400);
		return () => clearTimeout(t);
	}, [enabled, tourEnabled, id, startIfUnseen]);
}
