import { PasskeysCard } from "#/components/shared/passkeys-card";

/**
 * Standalone Passkeys page, shared by the admin and instructor personas.
 * `PasskeysCard` is a single full-height `ListCard` (like the Profile page), so
 * it fills the route's width and height and scrolls its list internally rather
 * than sitting as a small card at the top of an empty page.
 */
export function PasskeysPage() {
	return <PasskeysCard />;
}
