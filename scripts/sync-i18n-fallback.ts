import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const backendCatalog = resolve(repoRoot, "../backend/scripts/seed/translations/en.ts");
const outputPath = join(repoRoot, "src/lib/i18n/messages.generated.ts");

const { en } = (await import(backendCatalog)) as {
	en: Record<string, string>;
};

const entries = Object.entries(en).sort(([a], [b]) => a.localeCompare(b));

const body = entries
	.map(([key, value]) => `\t${JSON.stringify(key)}: ${JSON.stringify(value)},`)
	.join("\n");

const source = `// GENERATED FILE, do not edit.
//
// Mirrors the English catalog at backend/scripts/seed/translations/en.ts.
// Regenerate with:  bun run i18n:sync
//
// This is the compile-time key list and the offline fallback. At runtime the
// dictionary served by GET /i18n/:locale takes precedence, so copy edits and
// Nepali translations reach users without a frontend deploy.

export const fallbackMessages = {
${body}
} as const;

/** Every key the app is allowed to translate. */
export type MessageKey = keyof typeof fallbackMessages;
`;

if (process.argv.includes("--check")) {
	const { fallbackMessages } = (await import(outputPath)) as {
		fallbackMessages: Record<string, string>;
	};

	const drift = [
		...entries
			.filter(([key, value]) => fallbackMessages[key] !== value)
			.map(([key]) =>
				key in fallbackMessages ? `changed: ${key}` : `missing: ${key}`,
			),
		...Object.keys(fallbackMessages)
			.filter((key) => !(key in en))
			.map((key) => `removed upstream: ${key}`),
	];

	if (drift.length > 0) {
		console.error(
			`src/lib/i18n/messages.generated.ts is out of date with the backend catalog:\n  ${drift.join("\n  ")}\n\nRun: bun run i18n:sync`,
		);
		process.exit(1);
	}
	console.log(`i18n fallback is up to date (${entries.length} keys).`);
} else {
	writeFileSync(outputPath, source);
	console.log(
		`Wrote ${entries.length} keys to src/lib/i18n/messages.generated.ts`,
	);
}
