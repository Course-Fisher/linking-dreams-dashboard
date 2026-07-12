import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Persisted product-tour state.
 *
 * `completedTours` is the only slice written to storage — once a role's tour is
 * finished or skipped it never auto-opens again. The transient run state
 * (`activeTour` / `stepIndex`) is intentionally *not* persisted, so a refresh
 * mid-tour doesn't reopen it and there's no SSR/client hydration mismatch
 * (both start with `activeTour: null`).
 */
interface TutorialState {
	/** Tour id → whether the user has finished or skipped it. */
	completedTours: Record<string, boolean>;
	/** Currently running tour, or null when no tour is open. */
	activeTour: string | null;
	/** Zero-based index of the visible step in the active tour. */
	stepIndex: number;

	/** Open a tour from the top, regardless of completion. */
	start: (id: string) => void;
	/** Open a tour only if it's never been completed and none is running. */
	startIfUnseen: (id: string) => void;
	/** Re-run a completed tour (clears its completed flag first). */
	replay: (id: string) => void;
	next: () => void;
	prev: () => void;
	goTo: (index: number) => void;
	/** Dismiss early — still marks the tour complete so it won't auto-open. */
	skip: () => void;
	/** Reached the end — mark complete and close. */
	finish: () => void;
	hasCompleted: (id: string) => boolean;
}

/** localStorage on the client; inert no-op storage during SSR. */
export const storage = createJSONStorage(() =>
	typeof window !== "undefined"
		? window.localStorage
		: {
				getItem: () => null,
				setItem: () => {},
				removeItem: () => {},
			},
);

export const useTutorialStore = create<TutorialState>()(
	persist(
		(set, get) => ({
			completedTours: {},
			activeTour: null,
			stepIndex: 0,

			start: (id) => set({ activeTour: id, stepIndex: 0 }),

			startIfUnseen: (id) => {
				const { completedTours, activeTour } = get();
				if (activeTour || completedTours[id]) return;
				set({ activeTour: id, stepIndex: 0 });
			},

			replay: (id) => {
				set((s) => ({
					completedTours: { ...s.completedTours, [id]: false },
					activeTour: id,
					stepIndex: 0,
				}));
			},

			next: () => set((s) => ({ stepIndex: s.stepIndex + 1 })),
			prev: () => set((s) => ({ stepIndex: Math.max(0, s.stepIndex - 1) })),
			goTo: (index) => set({ stepIndex: Math.max(0, index) }),

			skip: () =>
				set((s) => ({
					completedTours: s.activeTour
						? { ...s.completedTours, [s.activeTour]: true }
						: s.completedTours,
					activeTour: null,
					stepIndex: 0,
				})),

			finish: () =>
				set((s) => ({
					completedTours: s.activeTour
						? { ...s.completedTours, [s.activeTour]: true }
						: s.completedTours,
					activeTour: null,
					stepIndex: 0,
				})),

			hasCompleted: (id) => !!get().completedTours[id],
		}),
		{
			name: "ld-tutorial",
			storage,
			// Only persist completion — never the live run state.
			partialize: (s) => ({ completedTours: s.completedTours }),
		},
	),
);
