import { useEffect } from "react";
import { useTutorialPreferenceStore } from "./preference-store";
import { useTutorialStore } from "./store";

export function useTourAutostart(id: string, enabled: boolean) {
	const startIfUnseen = useTutorialStore((s) => s.startIfUnseen);
	const tourEnabled = useTutorialPreferenceStore((s) => s.tourEnabled);

	useEffect(() => {
		if (!enabled || !tourEnabled) return;
		const t = setTimeout(() => startIfUnseen(id), 400);
		return () => clearTimeout(t);
	}, [enabled, tourEnabled, id, startIfUnseen]);
}
