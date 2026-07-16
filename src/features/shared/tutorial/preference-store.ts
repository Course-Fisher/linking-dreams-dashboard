import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./store";

/** User-controlled opt-in/out for the guided tour and the "How it works"
 * dialog, editable from Settings. Independent of `useTutorialStore`'s
 * completion tracking — this only gates whether the features run at all. */
interface TutorialPreferenceState {
	tourEnabled: boolean;
	howItWorksEnabled: boolean;
	/** Whether the user has completed/dismissed the "How it works" dialog at
	 * least once — once true, the sidebar nav item stops showing it. */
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
