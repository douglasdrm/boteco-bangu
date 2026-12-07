const token = process.env.INSTAGRAM_ACCESS_TOKEN;
const account = process.env.INSTAGRAM_USER_ID?.trim();
const version = process.env.INSTAGRAM_API_VERSION || "v27.0";
const configured = Boolean(token && /^\d+$/.test(account || "") && /^v\d+\.\d+$/.test(version));

function mediaLink(value, isPermalink) {
    try {
        const url = new URL(value);
        if (url.protocol !== "https:") return null;
        if (isPermalink) {
            return ["www.instagram.com", "instagram.com"].includes(url.hostname) &&
                /^\/(?:p|reel|tv)\/[\w-]+\/?$/.test(url.pathname) ? url.href : null;
        }
        return /\.(?:cdninstagram\.com|fbcdn\.net)$/.test(url.hostname) ? url.href : null;
    } catch {
        return null;
    }
}

export default async function handler(request, response) {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");

    if (request.method !== "GET") {
        response.setHeader("Allow", "GET");
        return response.status(405).end();
    }
    if (!configured) return response.status(503).end();

    const endpoint = new URL("https://graph.instagram.com/" + version + "/" + account + "/media");
    endpoint.searchParams.set("fields", "caption,media_type,media_url,thumbnail_url,permalink");
    endpoint.searchParams.set("limit", "6");

    try {
        const upstream = await fetch(endpoint, {
            headers: { Authorization: "Bearer " + token },
            signal: AbortSignal.timeout(7000)
        });
        if (!upstream.ok) return response.status(502).end();
        const data = await upstream.json();
        if (!Array.isArray(data.data)) return response.status(502).end();

        const posts = data.data.flatMap(media => {
            const url = mediaLink(media.permalink, true);
            const image = mediaLink(media.media_type === "VIDEO" ? media.thumbnail_url : media.media_url, false);
            if (!url || !image) return [];
            return [{ url, image, label: (media.caption || "").trim().slice(0, 150), video: media.media_type === "VIDEO" }];
        });

        response.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=300");
        return response.status(200).json({ posts });
    } catch {
        return response.status(502).end();
    }
}
