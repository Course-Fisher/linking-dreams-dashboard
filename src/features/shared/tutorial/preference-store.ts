import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./store";

/** User-controlled opt-in/out for the guided tour and the "How it works"
 * dialog, editable from Settings. Independent of `useTutorialStore`'s
 * completion tracking — this only gates whether the features run at all. */
interface TutorialPreferenceState {
	tourEnabled: boolean;
	howItWorksEnabled: boolean;
	setTourEnabled: (enabled: boolean) => void;
	setHowItWorksEnabled: (enabled: boolean) => void;
}

export const useTutorialPreferenceStore = create<TutorialPreferenceState>()(
	persist(
		(set) => ({
			tourEnabled: true,
			howItWorksEnabled: true,
			setTourEnabled: (tourEnabled) => set({ tourEnabled }),
			setHowItWorksEnabled: (howItWorksEnabled) => set({ howItWorksEnabled }),
		}),
		{ name: "ld-tutorial-preferences", storage },
	),
);
