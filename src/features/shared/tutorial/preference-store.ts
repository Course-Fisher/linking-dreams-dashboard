import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./store";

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
