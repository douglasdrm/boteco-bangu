(() => {
    "use strict";

    const timeZone = "America/Sao_Paulo";
    const localClock = new Intl.DateTimeFormat("en-CA", {
        timeZone, year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    const showDate = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "UTC", weekday: "long", month: "2-digit", day: "2-digit"
    });

    function localDateTime(date) {
        const parts = Object.fromEntries(localClock.formatToParts(date)
            .map(({ type, value }) => [type, value]));
        return { date: parts.year + "-" + parts.month + "-" + parts.day, time: parts.hour + ":" + parts.minute };
    }

    function formatHour(time) {
        const [hour, minute] = time.split(":");
        return Number(hour) + "h" + (minute === "00" ? "" : minute);
    }

    function happyHourState(time, start, end) {
        if (time < start) return ["before", "Happy Hour começa às " + formatHour(start)];
        if (time < end) return ["active", "Happy Hour acontecendo agora"];
        return ["after", "Happy Hour encerrado por hoje"];
    }

    function initMenu() {
        const button = document.getElementById("menu-btn");
        const menu = document.getElementById("mobile-menu");
        const mobile = window.matchMedia("(max-width: 760px)");

        function setOpen(open) {
            menu.hidden = !open;
            button.setAttribute("aria-expanded", String(open));
            button.textContent = open ? "Fechar" : "Menu";
            button.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
        }

        button.closest("nav").dataset.enhanced = "";
        button.hidden = false;
        button.addEventListener("click", () => setOpen(menu.hidden));
        menu.addEventListener("click", event => {
            if (event.target.closest("a")) setOpen(false);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && !menu.hidden) {
                setOpen(false);
                button.focus();
            }
        });
        mobile.addEventListener("change", () => setOpen(false));
    }

    function initMap() {
        const button = document.getElementById("map-open");
        const panel = document.getElementById("site-map");
        const template = document.getElementById("map-template");

        button.hidden = false;
        button.addEventListener("click", () => {
            const open = panel.hidden;
            if (open && !panel.firstElementChild) {
                panel.append(template.content.cloneNode(true));
            }
            panel.hidden = !open;
            button.setAttribute("aria-expanded", String(open));
            button.textContent = open ? "Ocultar mapa" : "Mostrar mapa";
        });
    }

    function initCarousel() {
        const carousel = document.querySelector(".site-hero .hero-carousel-container");
        const slides = [carousel.querySelector(".hero-slide"),
            ...document.getElementById("hero-slides").content.querySelectorAll("img")];
        const button = document.getElementById("hero-motion");
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let timer;
        let paused = false;
        let active = 0;
        let cursor = 0;
        let generation = 0;

        function update() {
            generation += 1;
            clearInterval(timer);
            button.hidden = motion.matches;
            button.textContent = paused ? "Retomar imagens" : "Pausar imagens";
            if (!paused && !motion.matches && !document.hidden) {
                timer = setInterval(advance, 6000);
            }
        }

        async function advance() {
            const currentGeneration = generation;
            cursor = (cursor + 1) % slides.length;
            const next = cursor;
            const image = slides[next];
            if (!carousel.contains(image)) carousel.prepend(image);

            try {
                await image.decode();
                if (currentGeneration !== generation || next !== cursor) return;
                slides[active].classList.remove("active");
                image.classList.add("active");
                active = next;
            } catch {
                // Keep the currently visible image if the next file fails to load.
            }
        }

        button.addEventListener("click", () => {
            paused = !paused;
            update();
        });
        motion.addEventListener("change", update);
        document.addEventListener("visibilitychange", update);
        update();
    }

    function upcomingShows(weekly, exceptions, now, days) {
        const start = new Date(now.date + "T00:00:00Z");
        const upcoming = [];
        for (let day = 0; day < days; day += 1) {
            const date = start.toISOString().slice(0, 10);
            const weekday = start.getUTCDay();
            const byId = new Map(weekly.filter(show => show.weekday === weekday)
                .map(show => [show.id, show]));

            for (const change of exceptions) {
                if (change.date !== date) continue;
                const regular = byId.get(change.id);
                if (change.cancelled && regular) {
                    byId.set(change.id, { ...regular, cancelled: true });
                    continue;
                }
                if (change.cancelled) continue;
                const show = { ...regular, ...change };
                if (regular && change.artist && change.artist !== regular.artist && !change.art) show.art = "";
                if (show.title && show.artist && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(show.time)) {
                    byId.set(show.id, show);
                }
            }

            const starts = Array.from(byId.values())
                .filter(show => date !== now.date || show.time >= now.time)
                .sort((a, b) => a.time.localeCompare(b.time));
            for (const show of starts) upcoming.push({ ...show, date });
            start.setUTCDate(start.getUTCDate() + 1);
        }
        return upcoming;
    }

    function showCard(show, isNext) {
        const card = document.createElement("li");

        function add(tag, content, className) {
            const element = document.createElement(tag);
            element.textContent = content;
            if (className) element.className = className;
            card.append(element);
            return element;
        }

        if (isNext) {
            card.dataset.next = "";
            add("strong", "Próxima apresentação", "show-label");
        } else if (show.cancelled) {
            add("strong", "Apresentação cancelada", "show-label");
        }

        if (!show.cancelled && /^\/?assets\/img\/[\w/-]+\.(?:webp|avif|jpe?g|png)$/i.test(show.art || "")) {
            const image = add("img", "", "show-art");
            image.src = "/" + show.art.replace(/^\//, "");
            image.alt = "";
            image.loading = "lazy";
        }
        add("span", showDate.format(new Date(show.date + "T00:00:00Z")), "show-day");
        add("h4", show.title);
        if (!show.cancelled) add("p", show.artist, "show-artist");
        add("time", formatHour(show.time)).dateTime = show.date + "T" + show.time;
        return card;
    }

    async function initSchedule() {
        const list = document.getElementById("agenda-list");
        const period = document.getElementById("agenda-period");
        const message = document.getElementById("agenda-message");
        const happy = document.getElementById("happy-hour");
        const status = document.getElementById("happy-status");
        const [happyStart, happyEnd] = Array.from(happy.querySelectorAll("time"), element => element.dateTime);
        const weekly = Array.from(list.querySelectorAll("[data-show]"), card => ({
            id: card.dataset.show, weekday: Number(card.dataset.weekday),
            title: card.querySelector("h4").textContent,
            artist: card.querySelector(".show-artist").textContent,
            time: card.querySelector("time").dateTime,
            art: card.dataset.art
        }));

        let exceptions;
        let previousMinute;
        let previousSchedule;

        function render() {
            const now = localDateTime(new Date());
            const minute = now.date + now.time;
            if (minute === previousMinute) return;
            previousMinute = minute;

            const [state, label] = happyHourState(now.time, happyStart, happyEnd);
            if (status.dataset.state !== state) {
                status.dataset.state = state;
                status.textContent = label;
                status.hidden = false;
            }
            if (!exceptions) return;

            const shows = upcomingShows(weekly, exceptions, now, 7);
            const schedule = JSON.stringify(shows);
            if (schedule === previousSchedule) return;
            previousSchedule = schedule;

            const next = shows.find(show => !show.cancelled);
            const cards = shows.map(show => showCard(show, show === next));
            period.textContent = "Próximos 7 dias";
            message.textContent = next ? "" : "Nenhuma apresentação prevista para os próximos 7 dias.";
            message.hidden = Boolean(next);
            list.replaceChildren(...cards);
        }

        render();
        setInterval(render, 15000);
        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) render();
        });

        try {
            const response = await fetch("/data/agenda.json");
            if (!response.ok) return;
            const data = await response.json();
            if (!Array.isArray(data.exceptions)) return;
            exceptions = data.exceptions.filter(change => change && typeof change.id === "string");
            previousMinute = undefined;
            render();
        } catch {
            // Keep the weekly schedule available if date-specific changes cannot be loaded.
        }
    }

    initMenu();
    initCarousel();
    initMap();
    initSchedule();
})();
