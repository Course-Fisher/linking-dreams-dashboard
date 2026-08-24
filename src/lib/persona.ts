export type Persona = "admin" | "instructor";

export function personaPath(persona: Persona, path: string): string {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `/${persona}${normalized}`;
}
