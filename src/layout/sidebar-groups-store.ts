import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SidebarGroupsState {
	collapsed: Record<string, boolean>;
	toggle: (key: string, open: boolean) => void;
}

const storage = createJSONStorage(() =>
	typeof window !== "undefined"
		? window.localStorage
		: {
				getItem: () => null,
				setItem: () => {},
				removeItem: () => {},
			},
);

export const useSidebarGroupsStore = create<SidebarGroupsState>()(
	persist(
		(set) => ({
			collapsed: {},
			toggle: (key, open) =>
				set((s) => ({ collapsed: { ...s.collapsed, [key]: !open } })),
		}),
		{ name: "ld-sidebar-groups", storage },
	),
);
