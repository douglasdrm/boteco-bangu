const apiKey = process.env.GOOGLE_PLACES_API_KEY;
const placeId = process.env.GOOGLE_PLACES_PLACE_ID?.trim();
const configured = Boolean(apiKey && /^[A-Za-z0-9_-]{8,255}$/.test(placeId || ""));
const fields = "rating,userRatingCount,reviews,googleMapsLinks,attributions";

function googleLink(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" &&
            ["google.com", "www.google.com", "maps.google.com", "maps.app.goo.gl"].includes(url.hostname)
            ? url.href : null;
    } catch {
        return null;
    }
}

function authorPhoto(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname.endsWith(".googleusercontent.com") ? url.href : null;
    } catch {
        return null;
    }
}

export default async function handler(request, response) {
    response.setHeader("Cache-Control", "private, no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");

    if (request.method !== "GET" && request.method !== "HEAD") {
        response.setHeader("Allow", "GET, HEAD");
        return response.status(405).end();
    }
    if (request.headers["sec-fetch-site"] === "cross-site") return response.status(403).end();
    if (!configured) return response.status(503).end();
    if (request.method === "HEAD") return response.status(204).end();

    try {
        const upstream = await fetch("https://places.googleapis.com/v1/places/" + placeId + "?languageCode=pt-BR", {
            headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": fields },
            signal: AbortSignal.timeout(7000)
        });
        if (!upstream.ok) return response.status(502).end();
        const data = await upstream.json();
        const reviews = (data.reviews || []).flatMap(review => {
            const url = googleLink(review.googleMapsUri);
            const text = review.text?.text || review.originalText?.text;
            const author = review.authorAttribution;
            if (!url || !text || !author?.displayName) return [];
            return [{
                text,
                rating: review.rating,
                relativeDate: review.relativePublishTimeDescription || null,
                author: author.displayName,
                authorUrl: googleLink(author.uri),
                authorPhoto: authorPhoto(author.photoUri),
                url
            }];
        });

        return response.status(200).json({
            rating: data.rating ?? null,
            count: data.userRatingCount ?? null,
            reviews,
            reviewsUrl: googleLink(data.googleMapsLinks?.reviewsUri),
            writeUrl: googleLink(data.googleMapsLinks?.writeAReviewUri),
            attributions: (data.attributions || []).map(({ provider, providerUri }) => ({
                provider, url: providerUri || null
            }))
        });
    } catch {
        return response.status(502).end();
    }
}
