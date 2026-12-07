(() => {
    "use strict";

    const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
    const integer = new Intl.NumberFormat("pt-BR");

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function link(text, href, className) {
        const anchor = element("a", text, className);
        anchor.href = href;
        return anchor;
    }

    function httpsUrl(value) {
        if (!value) return null;
        try {
            const url = new URL(value);
            return url.protocol === "https:" ? url.href : null;
        } catch {
            return null;
        }
    }

    function whenVisible(target, action) {
        if (!("IntersectionObserver" in window)) {
            action();
            return;
        }
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            action();
        }, { rootMargin: "120px" });
        observer.observe(target);
    }

    async function loadInstagram() {
        const list = document.getElementById("instagram-posts");
        try {
            const response = await fetch("/api/instagram");
            if (!response.ok) return;
            const { posts } = await response.json();
            if (!Array.isArray(posts) || !posts.length) return;

            for (const post of posts) {
                const url = httpsUrl(post.url);
                const source = httpsUrl(post.image);
                if (!url || !source) continue;
                const card = element("li");
                const anchor = link("", url, "instagram-post");
                const image = element("img");
                image.src = source;
                image.alt = post.label || "Publicação do Boteco Bangu no Instagram";
                image.loading = "lazy";
                image.decoding = "async";
                image.addEventListener("error", () => {
                    card.remove();
                    list.hidden = !list.childElementCount;
                }, { once: true });
                anchor.append(image);
                if (post.video) anchor.append(element("span", "Vídeo"));
                card.append(anchor);
                list.append(card);
            }
            list.hidden = !list.childElementCount;
        } catch {
            // The permanent profile link remains usable.
        }
    }

    function reviewCard(review) {
        const card = element("li", "", "review-card");
        const author = element("div", "", "review-author");
        const authorUrl = httpsUrl(review.authorUrl);
        const authorPhoto = httpsUrl(review.authorPhoto);
        if (authorPhoto) {
            const avatar = element("img");
            avatar.src = authorPhoto;
            avatar.alt = "";
            avatar.width = 30;
            avatar.height = 30;
            avatar.loading = "lazy";
            author.append(avatar);
        }
        author.append(authorUrl
            ? link(review.author, authorUrl)
            : element("span", review.author));
        card.append(author);

        const meta = [];
        if (typeof review.rating === "number") meta.push(decimal.format(review.rating) + " de 5");
        if (review.relativeDate) meta.push(review.relativeDate);
        if (meta.length) card.append(element("p", meta.join(" · "), "review-meta"));
        card.append(element("p", review.text));
        const url = httpsUrl(review.url);
        if (url) card.append(link("Ver comentário no Google Maps", url, "review-source"));
        return card;
    }

    function setupReviews() {
        const button = document.getElementById("reviews-load");
        const status = document.getElementById("reviews-status");
        const results = document.getElementById("review-results");
        const reference = document.getElementById("reviews-source");
        const write = document.getElementById("reviews-write");
        const summary = document.getElementById("reviews-summary");
        const list = document.getElementById("reviews-list");
        const attribution = document.getElementById("reviews-attributions");

        button.addEventListener("click", async () => {
            button.disabled = true;
            status.hidden = false;
            status.textContent = "Carregando avaliações do Google Maps…";

            try {
                const response = await fetch("/api/avaliacoes");
                if (!response.ok) throw new Error();
                const data = await response.json();
                const details = [];
                if (typeof data.rating === "number") details.push("Nota " + decimal.format(data.rating) + " de 5");
                if (typeof data.count === "number") {
                    details.push(integer.format(data.count) + (data.count === 1 ? " avaliação" : " avaliações"));
                }
                summary.textContent = details.join(" · ");
                summary.hidden = !details.length;
                list.replaceChildren(...data.reviews.map(reviewCard));
                list.hidden = !list.childElementCount;
                for (const item of data.attributions) {
                    if (!item.provider) continue;
                    const row = element("li");
                    const url = httpsUrl(item.url);
                    row.append(url ? link(item.provider, url) : element("span", item.provider));
                    attribution.append(row);
                }
                attribution.hidden = !attribution.childElementCount;

                const reviewsUrl = httpsUrl(data.reviewsUrl);
                if (reviewsUrl) reference.href = reviewsUrl;
                const writeUrl = httpsUrl(data.writeUrl);
                if (writeUrl) {
                    write.href = writeUrl;
                    write.hidden = false;
                }
                results.hidden = false;
                button.hidden = true;
                status.textContent = list.childElementCount
                    ? "Avaliações carregadas."
                    : "Consulte os comentários disponíveis no Google Maps pelo link acima.";
            } catch {
                status.textContent = "As avaliações estão temporariamente indisponíveis aqui. Consulte o nosso perfil no Google.";
                button.disabled = false;
            }
        });

        whenVisible(button.closest("section"), async () => {
            try {
                const response = await fetch("/api/avaliacoes", { method: "HEAD" });
                button.hidden = !response.ok;
            } catch {
                // The permanent Google profile link remains usable.
            }
        });
    }

    whenVisible(document.getElementById("instagram"), loadInstagram);
    setupReviews();
})();
