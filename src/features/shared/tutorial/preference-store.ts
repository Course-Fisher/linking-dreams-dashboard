import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./store";

interface TutorialPreferenceState {
	tourEnabled: boolean;
	howItWorksEnabled: boolean;
	howItWorksSeen: boolean;
	setTourEnabled: (enabled: boolean) => void;
	setHowItWorksEnabled: (enabled: boolean) => void;
	markHowItWorksSeen: () => void;
}

export const useTutorialPreferenceStore = create<TutorialPreferenceState>()(
	persist(
		(set) => ({
			tourEnabled: true,
			howItWorksEnabled: true,
			howItWorksSeen: false,
			setTourEnabled: (tourEnabled) => set({ tourEnabled }),
			setHowItWorksEnabled: (howItWorksEnabled) => set({ howItWorksEnabled }),
			markHowItWorksSeen: () => set({ howItWorksSeen: true }),
		}),
		{ name: "ld-tutorial-preferences", storage },
	),
);
