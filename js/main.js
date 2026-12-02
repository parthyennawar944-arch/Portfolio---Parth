/*
Template Name: meskerd-responsive-portfolio-website-template
File Name: main.js
Author Name: ThemeVault
Author URI: https://www.themevault.net/
Version: 2.0

Dependency-free. Bootstrap's own bundle drives the navbar, tabs, carousel,
accordion and scrollspy; everything below replaces what jQuery and its plugins
used to do.
*/
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Tabs: Bootstrap needs a tab list around its triggers, so triggers placed in a grid use their row as the list. */
    document.querySelectorAll('[data-bs-toggle="tab"], [data-bs-toggle="pill"]').forEach(function (t) {
        if (t.closest('.nav, .list-group, [role="tablist"]')) return;
        var host = t.closest(".row") || t.parentElement.parentElement; if (host && !host.getAttribute("role")) host.setAttribute("role", "tablist");
    });
    /* Scrollspy and tabs: mark the active item on its list item, so the menu styles colour it. */
    document.addEventListener("activate.bs.scrollspy", function (e) {
        var a = e.relatedTarget; if (!a || !a.closest) return;
        var ul = a.closest(".navbar-nav, .nav, ul"); if (ul) ul.querySelectorAll("li.active").forEach(function (li) { li.classList.remove("active"); });
        var li = a.closest("li"); if (li) li.classList.add("active");
        a.classList.remove("active");
    });
    document.addEventListener("shown.bs.tab", function (e) { var a = e.target, ul = a.closest('.nav, [role="tablist"]'); if (!ul) return; ul.querySelectorAll("li").forEach(function (li) { li.classList.remove("active"); }); ul.querySelectorAll("[data-bs-toggle]").forEach(function (t) { if (t !== a) t.classList.remove("active"); }); var li = a.closest("li"); if (li) li.classList.add("active"); });
    /* An open dropdown also gets .open on its parent, for styles that use it. */
    document.addEventListener("shown.bs.dropdown", function (e) { var p = e.target.closest(".dropdown, .btn-group, .dropup") || e.target.parentElement; if (p) p.classList.add("open"); });
    document.addEventListener("hidden.bs.dropdown", function (e) { var p = e.target.closest(".dropdown, .btn-group, .dropup") || e.target.parentElement; if (p) p.classList.remove("open"); });

    /* Contact form: check the fields, then show the thank-you message. Connect it to your own form handler or email service to receive messages. */
    var form = document.querySelector("form.tv-contact-form");
    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
            var note = form.querySelector(".tv-form-note");
            if (note) { note.hidden = false; note.focus(); }
            form.reset(); form.classList.remove("was-validated");
        });
    }
})();

/* Back-to-top button: appears after 100px of scrolling, scrolls smoothly up. */
(function () {
    var toTop = document.getElementById("back-to-top");
    if (!toTop) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var toggle = function () { toTop.classList.toggle("is-visible", window.scrollY > 100); };
    toggle(); window.addEventListener("scroll", toggle, { passive: true });
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
})();

/* Footer year */
(function () { var y = document.getElementById("tv-year"); if (y) y.textContent = String(new Date().getFullYear()); })();

/* No transitions while the page loads, and hover menus stay closed until the visitor moves the mouse or touches the screen, so a menu under a resting cursor doesn't flash open on page load. */
(function () {
    var body = document.body; body.classList.add("tv-nohover");
    var go = function () { requestAnimationFrame(function () { body.classList.remove("tv-preload"); }); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    var release = function () { body.classList.remove("tv-nohover"); ["mousemove", "touchstart", "keydown", "wheel"].forEach(function (t) { window.removeEventListener(t, release); }); };
    ["mousemove", "touchstart", "keydown", "wheel"].forEach(function (t) { window.addEventListener(t, release, { passive: true }); });
})();

(function () {
    "use strict";
    var body = document.body;
    var panels = [].slice.call(document.querySelectorAll("[data-panels] > .mk-panel"));
    var tabs = document.querySelector("[data-tabs]");
    var links = tabs ? [].slice.call(tabs.querySelectorAll("a[href^='#']")) : [];
    var opener = null;

    panels.forEach(function (p) { p.setAttribute("inert", ""); p.setAttribute("aria-hidden", "true"); });

    function show(id, focus) {
        var next = panels.filter(function (p) { return p.id === id; })[0];
        if (!next) return false;
        panels.forEach(function (p) {
            var on = p === next;
            p.classList.toggle("is-open", on);
            if (on) { p.removeAttribute("inert"); p.removeAttribute("aria-hidden"); } else { p.setAttribute("inert", ""); p.setAttribute("aria-hidden", "true"); }
        });
        body.classList.add("is-article-visible");
        links.forEach(function (a) { var on = a.getAttribute("href") === "#" + id; a.classList.toggle("is-current", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
        next.scrollTop = 0;
        if (focus) next.focus({ preventScroll: true });
        return true;
    }
    function hide(push) {
        if (!body.classList.contains("is-article-visible")) return;
        if (push) history.pushState(null, "", location.pathname + location.search);
        panels.forEach(function (p) { p.classList.remove("is-open"); p.setAttribute("inert", ""); p.setAttribute("aria-hidden", "true"); });
        body.classList.remove("is-article-visible");
        links.forEach(function (a) { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
        if (opener && opener.focus) opener.focus({ preventScroll: true });
        opener = null;
    }
    var isPanel = function (id) { return panels.some(function (p) { return p.id === id; }); };

    document.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("a[href^='#']") : null;
        if (t) {
            var href = t.getAttribute("href");
            if (href === "#") { if (t.closest(".mk-bar__brand")) { e.preventDefault(); hide(true); window.scrollTo(0, 0); } return; }
            if (isPanel(href.slice(1))) {
                e.preventDefault(); opener = t;
                var card = t.closest(".mk-card"); if (card && href === "#project") fillProject(card);
                history.pushState(null, "", href); show(href.slice(1), true); return;
            }
        }
        /* a click on the dimmed table beside a tray closes it */
        if (body.classList.contains("is-article-visible") && !e.target.closest(".mk-panel") && !e.target.closest(".mk-bar")) hide(true);
    });
    panels.forEach(function (p) {
        p.querySelectorAll(".close").forEach(function (c) { c.addEventListener("click", function () { hide(true); }); });
    });
    window.addEventListener("keyup", function (e) { if (e.key === "Escape" || e.keyCode === 27) hide(true); });
    window.addEventListener("hashchange", function () {
        var h = location.hash;
        if (h === "" || h === "#") hide(false);
        else if (isPanel(h.slice(1))) show(h.slice(1), false);
    });
    window.addEventListener("load", function () {
        var h = location.hash;
        if (h && h !== "#" && isPanel(h.slice(1))) show(h.slice(1), false);
    });

    /* the Project tray shows whichever card was opened: title, place, season, summary and photo come from the card */
    function fillProject(card) {
        var set = function (sel, fn) { var el = document.querySelector(sel); if (el) fn(el); };
        var title = (card.querySelector("h3") || {}).textContent || "";
        var img = card.querySelector("img");
        set("[data-project-title]", function (el) { el.textContent = title; });
        set("[data-project-crumb]", function (el) { el.textContent = title; });
        set("[data-project-place]", function (el) { el.textContent = card.getAttribute("data-place") || ""; });
        set("[data-project-season]", function (el) { el.textContent = card.getAttribute("data-season") || ""; });
        set("[data-project-summary]", function (el) { el.textContent = (card.querySelector(".gallery-content p") || {}).textContent || ""; });
        set("[data-project-caption]", function (el) { el.textContent = title + ", " + (card.getAttribute("data-place") || "").split(",")[0]; });
        set("[data-project-photo]", function (el) { if (img) { el.src = img.getAttribute("src"); el.alt = img.alt; } });
    }
    /* a form marked data-inplace validates, shows its success note and resets, with no page change */
    [].slice.call(document.querySelectorAll("form[data-inplace]")).forEach(function (f) {
        f.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
            var note = f.querySelector(".tv-form-note");
            if (note) { note.hidden = false; note.focus(); }
            f.reset(); f.classList.remove("was-validated");
        });
    });

    /* ---- theme toggle: Nordic Frost -> Light Table -> Aged Parchment ---- */
    var themeBtn = document.getElementById("mk-theme-toggle");
    if (themeBtn) {
        var themes = [
            { id: "nordic", cls: "theme-nordic", label: "Theme: Nordic Frost" },
            { id: "light", cls: "", label: "Theme: Light Table" },
            { id: "parchment", cls: "theme-parchment", label: "Theme: Parchment" }
        ];
        var themeLabel = themeBtn.querySelector(".mk-theme-toggle__label");
        function applyTheme(themeId) {
            var match = themes[0];
            themes.forEach(function (t) {
                if (t.cls) body.classList.remove(t.cls);
                if (t.id === themeId) match = t;
            });
            if (match.cls) body.classList.add(match.cls);
            themeBtn.setAttribute("data-theme", match.id);
            themeBtn.setAttribute("aria-pressed", match.id !== "light" ? "true" : "false");
            if (themeLabel) themeLabel.textContent = match.label;
        }
        var initialTheme = "nordic";
        try {
            var saved = localStorage.getItem("mk-theme-v2");
            if (saved === "light" || saved === "parchment" || saved === "nordic") initialTheme = saved;
        } catch (_) {}
        applyTheme(initialTheme);
        themeBtn.addEventListener("click", function () {
            var current = themeBtn.getAttribute("data-theme") || "nordic";
            var idx = themes.findIndex(function (t) { return t.id === current; });
            var next = themes[(idx + 1) % themes.length].id;
            applyTheme(next);
            try { localStorage.setItem("mk-theme-v2", next); } catch (_) {}
        });
    }

    /* ---- hero cursor grid spotlight ---- */
    var hero = document.querySelector(".mk-hero");
    if (hero) {
        var rafId = 0, nextX = 0, nextY = 0;
        hero.addEventListener("pointermove", function (e) {
            var rect = hero.getBoundingClientRect();
            nextX = e.clientX - rect.left;
            nextY = e.clientY - rect.top;
            if (!rafId) {
                rafId = requestAnimationFrame(function () {
                    hero.style.setProperty("--mx", nextX + "px");
                    hero.style.setProperty("--my", nextY + "px");
                    hero.classList.add("is-grid-active");
                    rafId = 0;
                });
            }
        });
        hero.addEventListener("pointerleave", function () {
            hero.classList.remove("is-grid-active");
        });
    }

    /* ---- Nordic Frost interactive aura parallax & cursor glow ---- */
    var auraOrbs = [].slice.call(document.querySelectorAll(".mk-aura-orb[data-parallax]"));
    var auraCursor = document.getElementById("mk-aura-cursor");
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var touchOnly = window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if ((auraOrbs.length || auraCursor) && !reducedMotion && !touchOnly) {
        var targetNX = 0, targetNY = 0, curNX = 0, curNY = 0;
        var targetCX = window.innerWidth * 0.5, targetCY = window.innerHeight * 0.5;
        var curCX = targetCX, curCY = targetCY;
        var auraRaf = 0;
        var LERP = 0.07;

        function tickAura() {
            if (!body.classList.contains("theme-nordic")) { auraRaf = 0; return; }
            curNX += (targetNX - curNX) * LERP;
            curNY += (targetNY - curNY) * LERP;
            curCX += (targetCX - curCX) * LERP;
            curCY += (targetCY - curCY) * LERP;

            auraOrbs.forEach(function (orb) {
                var range = parseFloat(orb.getAttribute("data-parallax")) || 30;
                var ox = (curNX * range * 2).toFixed(2);
                var oy = (curNY * range * 2).toFixed(2);
                orb.style.transform = "translate3d(" + ox + "px, " + oy + "px, 0)";
            });

            if (auraCursor) {
                auraCursor.style.transform = "translate3d(" + curCX.toFixed(1) + "px, " + curCY.toFixed(1) + "px, 0)";
            }

            var settled = Math.abs(targetNX - curNX) < 0.0005 &&
                Math.abs(targetNY - curNY) < 0.0005 &&
                Math.abs(targetCX - curCX) < 0.25 &&
                Math.abs(targetCY - curCY) < 0.25;
            if (!settled) {
                auraRaf = requestAnimationFrame(tickAura);
            } else {
                auraRaf = 0;
            }
        }

        document.addEventListener("pointermove", function (e) {
            if (e.pointerType === "touch" || !body.classList.contains("theme-nordic")) return;
            targetNX = (e.clientX / (window.innerWidth || 1)) - 0.5;
            targetNY = (e.clientY / (window.innerHeight || 1)) - 0.5;
            targetCX = e.clientX;
            targetCY = e.clientY;
            body.classList.add("is-aura-active");
            if (!auraRaf) auraRaf = requestAnimationFrame(tickAura);
        }, { passive: true });

        document.addEventListener("pointerleave", function () {
            body.classList.remove("is-aura-active");
            targetNX = 0;
            targetNY = 0;
            if (!auraRaf && body.classList.contains("theme-nordic")) auraRaf = requestAnimationFrame(tickAura);
        });
    }

    /* ---- Intro wall mural: airy tapered silhouette twigs, pointed leaves & drifting leaf fall ---- */
    var mural = document.getElementById("mk-intro-mural");
    if (mural) {
        var NS = "http://www.w3.org/2000/svg";
        var seed = 20261207;
        function rand() {
            seed = (seed + 0x6D2B79F5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        function svgEl(tag, attrs) {
            var el = document.createElementNS(NS, tag);
            for (var k in attrs) {
                if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, String(attrs[k]));
            }
            return el;
        }
        function cubicPt(b, t) {
            var mt = 1 - t;
            var mt2 = mt * mt, t2 = t * t;
            var x = mt2 * mt * b[0] + 3 * mt2 * t * b[2] + 3 * mt * t2 * b[4] + t2 * t * b[6];
            var y = mt2 * mt * b[1] + 3 * mt2 * t * b[3] + 3 * mt * t2 * b[5] + t2 * t * b[7];
            var dx = 3 * mt2 * (b[2] - b[0]) + 6 * mt * t * (b[4] - b[2]) + 3 * t2 * (b[6] - b[4]);
            var dy = 3 * mt2 * (b[3] - b[1]) + 6 * mt * t * (b[5] - b[3]) + 3 * t2 * (b[7] - b[5]);
            return { x: x, y: y, ang: Math.atan2(dy, dx) * (180 / Math.PI) };
        }
        function addLeaf(parent, x, y, deg, len, wid) {
            var qx = (len * 0.40).toFixed(1), lx = len.toFixed(1), w = wid.toFixed(1);
            parent.appendChild(svgEl("path", {
                d: "M0,0 Q" + qx + ",-" + w + " " + lx + ",0 Q" + qx + "," + w + " 0,0 Z",
                transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + deg.toFixed(1) + ")",
                fill: "var(--mural-leaf)"
            }));
        }
        function addCluster(parent, x, y, baseDeg, count, scale, anchors) {
            for (var i = 0; i < count; i++) {
                var spread = (i - (count - 1) / 2) * (22 + rand() * 8) + (rand() - 0.5) * 8;
                var len = (8.5 + rand() * 5.2) * scale;
                var wid = (1.65 + rand() * 0.75) * scale;
                addLeaf(parent, x, y, baseDeg + spread, len, wid);
            }
            if (anchors && x > 24 && x < 520 && y < 370 && rand() > 0.3) {
                anchors.push({ x: x, y: y, scale: scale });
            }
        }
        function addSlenderShoot(twigsG, leavesG, x, y, angleDeg, length, thickness, anchors) {
            var rad = angleDeg * (Math.PI / 180);
            var bend = (rand() - 0.5) * 0.42;
            var mx = x + Math.cos(rad + bend * 0.45) * (length * 0.54);
            var my = y + Math.sin(rad + bend * 0.45) * (length * 0.54);
            var ex = x + Math.cos(rad + bend) * length;
            var ey = y + Math.sin(rad + bend) * length;
            twigsG.appendChild(svgEl("path", {
                d: "M" + x.toFixed(1) + "," + y.toFixed(1) + " Q" + mx.toFixed(1) + "," + my.toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1),
                stroke: "var(--mural-twig)",
                "stroke-width": thickness.toFixed(2),
                "stroke-linecap": "round"
            }));
            addCluster(leavesG, mx, my, angleDeg + (rand() > 0.5 ? -34 : 34), 2, 0.85, anchors);
            addCluster(leavesG, ex, ey, angleDeg + bend * 30, 3, 0.94, anchors);

            if (length > 36) {
                var forkDeg = angleDeg + (rand() > 0.5 ? 26 : -26);
                var fr = forkDeg * (Math.PI / 180);
                var fx = mx + Math.cos(fr) * (length * 0.46);
                var fy = my + Math.sin(fr) * (length * 0.46);
                twigsG.appendChild(svgEl("path", {
                    d: "M" + mx.toFixed(1) + "," + my.toFixed(1) + " L" + fx.toFixed(1) + "," + fy.toFixed(1),
                    stroke: "var(--mural-twig)",
                    "stroke-width": Math.max(0.55, thickness * 0.6).toFixed(2),
                    "stroke-linecap": "round"
                }));
                addCluster(leavesG, fx, fy, forkDeg, 3, 0.82, anchors);
            }
        }
        function addDroopingTwig(twigsG, x, y, dropLen, driftX, anchors) {
            var g = svgEl("g", { class: "mk-mural__droop" });
            g.style.setProperty("--droop-dur", (6.0 + rand() * 3.5).toFixed(2) + "s");
            g.style.setProperty("--droop-delay", (-rand() * 5).toFixed(2) + "s");
            var cx1 = x + driftX * 0.35 + (rand() - 0.5) * 6;
            var cy1 = y + dropLen * 0.48;
            var ex = x + driftX;
            var ey = y + dropLen;
            g.appendChild(svgEl("path", {
                d: "M" + x.toFixed(1) + "," + y.toFixed(1) + " Q" + cx1.toFixed(1) + "," + cy1.toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1),
                stroke: "var(--mural-twig)",
                "stroke-width": (0.65 + rand() * 0.35).toFixed(2),
                "stroke-linecap": "round"
            }));
            var steps = 2 + Math.floor(rand() * 2);
            for (var i = 1; i <= steps; i++) {
                var t = i / (steps + 0.4);
                var px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx1 + t * t * ex;
                var py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy1 + t * t * ey;
                var side = i % 2 === 0 ? 1 : -1;
                addLeaf(g, px, py, 90 + side * (28 + rand() * 18), 7.5 + rand() * 3.5, 1.55 + rand() * 0.5);
            }
            addCluster(g, ex, ey, 90 + (driftX >= 0 ? 8 : -8), 2, 0.78, anchors);
            twigsG.appendChild(g);
        }

        function populateBough(twigsG, leavesG, specs, anchors) {
            specs.forEach(function (spec) {
                spec.tShoots.forEach(function (entry) {
                    var pt = cubicPt(spec.curve, entry.t);
                    var ang = pt.ang + entry.offsetDeg;
                    addSlenderShoot(twigsG, leavesG, pt.x, pt.y, ang, entry.len, entry.w, anchors);
                });
                if (spec.tDroops) {
                    spec.tDroops.forEach(function (entry) {
                        var pt = cubicPt(spec.curve, entry.t);
                        addDroopingTwig(twigsG, pt.x, pt.y + 1, entry.drop, entry.drift, anchors);
                    });
                }
                if (spec.tipCluster) {
                    var end = cubicPt(spec.curve, 1);
                    addCluster(leavesG, end.x, end.y, end.ang, 3, 0.88, anchors);
                }
            });
        }

        var upperTwigs = mural.querySelector(".mk-mural__upper-twigs");
        var upperLeaves = mural.querySelector(".mk-mural__upper-leaves");
        var lowerTwigs = mural.querySelector(".mk-mural__lower-twigs");
        var lowerLeaves = mural.querySelector(".mk-mural__lower-leaves");
        var fallingG = mural.querySelector(".mk-mural__falling");
        var anchors = [];

        if (upperTwigs && upperLeaves) {
            populateBough(upperTwigs, upperLeaves, [
                {
                    curve: [-30, 162, 110, 145, 265, 123, 385, 114],
                    tShoots: [
                        { t: 0.22, offsetDeg: -36, len: 36, w: 1.25 },
                        { t: 0.36, offsetDeg: 42, len: 28, w: 1.05 },
                        { t: 0.62, offsetDeg: -34, len: 32, w: 1.0 },
                        { t: 0.84, offsetDeg: -28, len: 26, w: 0.9 }
                    ],
                    tDroops: [
                        { t: 0.28, drop: 34, drift: -6 },
                        { t: 0.56, drop: 38, drift: 7 },
                        { t: 0.78, drop: 30, drift: 5 }
                    ]
                },
                {
                    curve: [385, 114, 448, 110, 496, 113, 534, 122],
                    tShoots: [
                        { t: 0.35, offsetDeg: -34, len: 26, w: 0.85 },
                        { t: 0.68, offsetDeg: 32, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.52, drop: 32, drift: 8 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [148, 140, 210, 112, 290, 82, 442, 76],
                    tShoots: [
                        { t: 0.25, offsetDeg: -32, len: 30, w: 1.05 },
                        { t: 0.52, offsetDeg: -26, len: 28, w: 0.9 },
                        { t: 0.76, offsetDeg: 28, len: 24, w: 0.8 }
                    ],
                    tDroops: [
                        { t: 0.42, drop: 26, drift: 4 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [278, 124, 332, 134, 422, 152, 494, 153],
                    tShoots: [
                        { t: 0.42, offsetDeg: 30, len: 24, w: 0.85 },
                        { t: 0.74, offsetDeg: -24, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.60, drop: 28, drift: 6 }
                    ],
                    tipCluster: true
                }
            ], anchors);
        }

        if (lowerTwigs && lowerLeaves) {
            populateBough(lowerTwigs, lowerLeaves, [
                {
                    curve: [-30, 324, 90, 324, 200, 294, 294, 291],
                    tShoots: [
                        { t: 0.20, offsetDeg: -38, len: 34, w: 1.2 },
                        { t: 0.44, offsetDeg: -34, len: 32, w: 1.05 },
                        { t: 0.64, offsetDeg: -30, len: 26, w: 0.9 }
                    ],
                    tDroops: [
                        { t: 0.30, drop: 36, drift: -5 },
                        { t: 0.58, drop: 34, drift: 6 },
                        { t: 0.88, drop: 32, drift: -4 }
                    ]
                },
                {
                    curve: [294, 291, 372, 292, 460, 314, 530, 338],
                    tShoots: [
                        { t: 0.32, offsetDeg: -32, len: 30, w: 0.95 },
                        { t: 0.58, offsetDeg: -26, len: 28, w: 0.85 },
                        { t: 0.78, offsetDeg: 28, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.44, drop: 36, drift: 7 },
                        { t: 0.72, drop: 30, drift: 5 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [112, 319, 176, 344, 290, 384, 406, 381],
                    tShoots: [
                        { t: 0.28, offsetDeg: 32, len: 28, w: 0.95 },
                        { t: 0.58, offsetDeg: -28, len: 26, w: 0.85 },
                        { t: 0.80, offsetDeg: 24, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.46, drop: 30, drift: 5 }
                    ],
                    tipCluster: true
                }
            ], anchors);
        }

        if (fallingG && anchors.length) {
            var leafCount = Math.min(14, anchors.length);
            var step = Math.max(1, Math.floor(anchors.length / leafCount));
            for (var f = 0; f < leafCount; f++) {
                var a = anchors[(f * step) % anchors.length];
                var wrap = svgEl("g", { transform: "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ")" });
                var maxFall = Math.max(85, 438 - a.y);
                var fallDy = Math.min(maxFall, 130 + rand() * 110);
                var leaf = svgEl("path", {
                    class: "mk-mural__falling-leaf",
                    d: "M0,0 Q4.6,-2.1 11.2,0 Q4.6,2.1 0,0 Z",
                    fill: "var(--mural-leaf)"
                });
                leaf.style.setProperty("--fall-dx", ((rand() - 0.3) * 52).toFixed(1) + "px");
                leaf.style.setProperty("--fall-sway", ((rand() > 0.5 ? 1 : -1) * (10 + rand() * 14)).toFixed(1) + "px");
                leaf.style.setProperty("--fall-dy", fallDy.toFixed(1) + "px");
                leaf.style.setProperty("--fall-rot-0", (rand() * 120 - 60).toFixed(0) + "deg");
                leaf.style.setProperty("--fall-rot-1", (160 + rand() * 190).toFixed(0) + "deg");
                leaf.style.setProperty("--fall-dur", (8.0 + rand() * 5.0).toFixed(2) + "s");
                leaf.style.setProperty("--fall-delay", (-rand() * 11).toFixed(2) + "s");
                wrap.appendChild(leaf);
                fallingG.appendChild(wrap);
            }
        }
    }
})();
