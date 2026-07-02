import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Reactively tracks the user's `prefers-reduced-motion` setting. Used to gate
 * count-up / chart entrance animations so motion-sensitive users see final
 * values immediately. SSR-safe (defaults to "no preference" until mounted).
 */
export function usePrefersReducedMotion() {
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const mql = window.matchMedia(QUERY);
		setReduced(mql.matches);
		const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, []);

	return reduced;
}
