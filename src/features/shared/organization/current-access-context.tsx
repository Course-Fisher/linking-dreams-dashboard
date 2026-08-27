import { createContext, type ReactNode, useContext } from "react";
import type { Persona } from "#/lib/persona";
import type { IRoleScope } from "./types";

export interface CurrentAccess {
	permissions?: Record<string, string[]>;
	scope?: IRoleScope | null;
}

interface CurrentAccessValue {
	data: CurrentAccess | undefined;
	isSuccess: boolean;
	persona: Persona;
}

const CurrentAccessContext = createContext<CurrentAccessValue>({
	data: undefined,
	isSuccess: false,
	persona: "admin",
});

export function CurrentAccessProvider({
	value,
	children,
}: {
	value: CurrentAccessValue;
	children: ReactNode;
}) {
	return (
		<CurrentAccessContext.Provider value={value}>
			{children}
		</CurrentAccessContext.Provider>
	);
}

export function useCurrentAccess(): CurrentAccessValue {
	return useContext(CurrentAccessContext);
}

export function usePersona(): Persona {
	return useContext(CurrentAccessContext).persona;
}
