(() => {
    "use strict";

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

    whenVisible(document.getElementById("instagram"), loadInstagram);
})();
