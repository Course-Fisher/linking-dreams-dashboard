import { useQuery } from "@tanstack/react-query";
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";
import {
	applyUiPreferences,
	getInitialUiPreferences,
	writePreferencesCookie,
} from "./apply";
import { UI_PREFERENCE_DEFAULTS } from "./constants";
import { useResetUiPreferences, useUpdateUiPreferences } from "./mutations";
import { getUiPreferencesOptions } from "./queries";
import type { IUiPreferences } from "./types";

interface UiPreferencesContextValue {
	preferences: IUiPreferences;
	setPreference: <K extends keyof IUiPreferences>(
		key: K,
		value: IUiPreferences[K],
	) => void;
	reset: () => void;
	isDefault: boolean;
}

const UiPreferencesContext = createContext<UiPreferencesContextValue>({
	preferences: UI_PREFERENCE_DEFAULTS,
	setPreference: () => {},
	reset: () => {},
	isDefault: true,
});

export function UiPreferencesProvider({ children }: { children: ReactNode }) {
	const [local, setLocal] = useState<IUiPreferences>(getInitialUiPreferences);

	const { data: server } = useQuery(getUiPreferencesOptions());
	const { mutate: save } = useUpdateUiPreferences();
	const { mutate: resetRemote } = useResetUiPreferences();

	const preferences = server ?? local;

	useEffect(() => {
		applyUiPreferences(preferences);
		writePreferencesCookie(preferences);
	}, [preferences]);

	const setPreference = <K extends keyof IUiPreferences>(
		key: K,
		value: IUiPreferences[K],
	) => {
		setLocal((current) => ({ ...current, [key]: value }));
		save({ [key]: value });
	};

	const reset = () => {
		setLocal(UI_PREFERENCE_DEFAULTS);
		resetRemote();
	};

	const isDefault = (
		Object.keys(UI_PREFERENCE_DEFAULTS) as (keyof IUiPreferences)[]
	).every((key) => preferences[key] === UI_PREFERENCE_DEFAULTS[key]);

	return (
		<UiPreferencesContext
			value={{ preferences, setPreference, reset, isDefault }}
		>
			{children}
		</UiPreferencesContext>
	);
}

export function useUiPreferences() {
	return useContext(UiPreferencesContext);
}
