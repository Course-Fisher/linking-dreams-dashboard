import { useEffect } from "react";
import { useTutorialStore } from "./store";

export function useTourAutostart(id: string, enabled: boolean) {
	const startIfUnseen = useTutorialStore((s) => s.startIfUnseen);

	useEffect(() => {
		if (!enabled) return;
		const t = setTimeout(() => startIfUnseen(id), 400);
		return () => clearTimeout(t);
	}, [enabled, id, startIfUnseen]);
}
