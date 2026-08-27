const YOUTUBE_HOSTS = new Set([
	"youtube.com",
	"www.youtube.com",
	"m.youtube.com",
	"music.youtube.com",
	"youtu.be",
	"www.youtu.be",
]);

const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

export function videoEmbedUrl(url: string | null | undefined): string | null {
	if (!url) return null;

	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		return null;
	}

	const host = parsed.hostname.toLowerCase();

	if (YOUTUBE_HOSTS.has(host)) {
		const id =
			host === "youtu.be" || host === "www.youtu.be"
				? parsed.pathname.slice(1).split("/")[0]
				: parsed.pathname.startsWith("/embed/") ||
						parsed.pathname.startsWith("/shorts/")
					? parsed.pathname.split("/")[2]
					: parsed.searchParams.get("v");
		if (!id) return null;
		const start =
			parsed.searchParams.get("t") ?? parsed.searchParams.get("start");
		const seconds = start ? Number.parseInt(start, 10) : null;
		const query =
			seconds && Number.isFinite(seconds) ? `?start=${seconds}` : "";
		return `https://www.youtube-nocookie.com/embed/${id}${query}`;
	}

	if (VIMEO_HOSTS.has(host)) {
		const id = parsed.pathname.split("/").filter(Boolean).pop();
		if (!id || !/^\d+$/.test(id)) return null;
		return `https://player.vimeo.com/video/${id}`;
	}

	return null;
}
