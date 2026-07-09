import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface TutorialState {
	completedTours: Record<string, boolean>;
	activeTour: string | null;
	stepIndex: number;

	start: (id: string) => void;
	startIfUnseen: (id: string) => void;
	replay: (id: string) => void;
	next: () => void;
	prev: () => void;
	goTo: (index: number) => void;
	skip: () => void;
	finish: () => void;
	hasCompleted: (id: string) => boolean;
}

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
			partialize: (s) => ({ completedTours: s.completedTours }),
		},
	),
);
