const about = document.querySelector("#about-public");
const aboutReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const aboutChapters = [...about.querySelectorAll(".about-chapter")];
const aboutLinks = [...about.querySelectorAll(".about-chapter-nav a")];
const aboutProgress = about.querySelector("progress");

const scenePalettes = [
    ["#17132d", "#b49aff", "#30254f", "#523879"],
    ["#322038", "#f1a1bc", "#4b2e50", "#794a6c"],
    ["#12363c", "#7ee0be", "#1c555b", "#346d6b"],
    ["#222d56", "#9db8ff", "#344373", "#5066a4"],
    ["#4a3045", "#ffbd91", "#684252", "#9f5e64"],
    ["#ae697c", "#ffe0ab", "#704766", "#945a75"]
];

const dayScenePalettes = [
    ["#a8dcfa", "#fff1ab", "#d6edff", "#6386bf"],
    ["#f9d1db", "#a4486e", "#f5a9ba", "#ac668a"],
    ["#b4e8db", "#f3fff0", "#85cbbb", "#3e8b80"],
    ["#c9dbff", "#f0f6ff", "#a9bdf2", "#6d88c6"],
    ["#ffdbbf", "#fdf2d1", "#efb497", "#b57577"],
    ["#ffd2ac", "#fff1af", "#f4ad9e", "#c77783"]
];

const workplaceNames = ["health", "creative", "engineering", "technology", "business"];
const aboutWorkplaces = workplaceNames.map(() => new Image());

function updateAboutWorkplaces() {
    aboutWorkplaces.forEach((image, index) => {
        const source = cityArtSource(workplaceNames[index]);
        if (image.getAttribute("src") !== source) image.src = source;
    });
}

function drawAboutScene(scene, scroll, reveal, time, pointer, daytime) {
    const { context: ctx, index } = scene;
    if (!ctx) return;
    const palettes = daytime ? dayScenePalettes : scenePalettes;
    const [sky, light, far, near] = palettes[index];
    const ink = daytime ? "#3c3b5e" : "#111329";
    const rect = (x, y, w, h, fill) => {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const layer = (speed, draw) => {
        ctx.save();
        ctx.translate(0, Math.round(scroll * speed));
        draw();
        ctx.restore();
    };
    const cloud = (x, y, n) => {
        rect(x + 12 * n, y, 27 * n, 6 * n, far);
        rect(x + 6 * n, y + 5 * n, 44 * n, 6 * n, far);
        rect(x, y + 10 * n, 59 * n, 6 * n, far);
        rect(x + 8 * n, y + 16 * n, 40 * n, 2 * n, light);
    };
    const building = (x, bottom, w, h, color, windows) => {
        rect(x, bottom - h, w, h, color);
        rect(x + 3, bottom - h - 4, w - 6, 4, color);
        if (!windows) return;
        for (let row = 10; row < h - 5; row += 11) {
            for (let col = 6; col < w - 4; col += 8) {
                if ((col + row + x) % 4 === 0) continue;
                rect(x + col, bottom - h + row, 3, 4,
                    (Math.floor(time / 2200) + col + row + x) % 5 === 0 ? near : light);
            }
        }
    };
    const pixelPerson = (x, y, color, neutral = false) => {
        rect(x + 3, y, 9, 9, ink);
        rect(x + 1, y + 10, 13, 11, color);
        rect(x + 3, y + 21, 4, 6, ink);
        rect(x + 9, y + 21, 4, 6, ink);
        if (!neutral) rect(x + 5, y + 4, 5, 4, light);
    };

    rect(0, 0, 480, 300, sky);
    layer(.1, () => {
        if (!daytime) {
            for (let i = 0; i < 48; i++) {
                const x = (i * 83 + 11) % 479;
                const y = (i * 47) % 178;
                rect(x, y + (i % 3 ? 0 : Math.round(Math.sin(time / 1300 + i) * 3)), i % 13 ? 1 : 2, 1,
                    (i + Math.floor(time / 1700)) % 5 ? near : light);
            }
        }
        if (index === 5 || (daytime && index === 0)) {
            const sunY = index === 5 ? 99 : 68;
            for (let row = -14; row <= 14; row++) {
                const span = Math.floor(Math.sqrt(225 - row * row)) * 3;
                rect(358 - span, sunY + row * 3, span * 2, 3, row > 6 ? "#ffb876" : light);
            }
        }
        for (let i = 0; i < 3; i++) {
            const x = 78 + i * 130 + Math.sin(time / 4200 + i) * 13;
            const y = 46 + (i * 31) % 55;
            const dx = pointer ? x + 27 - pointer.x : 0;
            const dy = pointer ? y + 10 - pointer.y : 0;
            const distance = Math.hypot(dx, dy);
            const repel = pointer && distance < 105 ? (105 - distance) / 105 : 0;
            cloud(x + (distance ? dx / distance * repel * 42 : 0), y + (distance ? dy / distance * repel * 24 : 0), 1 + i % 2);
        }
    });

    layer(.3, () => {
        for (let i = 0; i < 20; i++) {
            const h = 21 + (i * 47 + index * 5) % 106;
            building(i * 26 - 12, 222, 23, h, far, index === 0 || index === 5);
        }
        for (let y = 180; y < 231; y += 4) {
            for (let x = y % 8; x < 480; x += 8) rect(x, y, 2, 2, near);
        }
    });

    layer(.6, () => {
        if (index === 1) {
            for (let y = 0; y < 102; y += 4) {
                const spread = y * 1.5;
                rect(287 - spread, 252 - y, 20, 4, near);
                rect(287 + spread, 252 - y, 20, 4, near);
            }
            for (const [x, y] of [[147, 147], [293, 139], [416, 148]]) {
                rect(x, y, 4, 47, ink);
                rect(x - 12, y + 4, 28, 10, light);
                rect(x + 12, y + 7, 10, 3, light);
                ctx.font = "bold 16px monospace";
                ctx.fillStyle = light;
                ctx.fillText("?", x - 3, y - 8 + Math.round(Math.sin(time / 700 + x) * 3));
            }
            pixelPerson(291, 217, light);
        } else if (index === 2) {
            aboutWorkplaces.forEach((image, i) => {
                const x = 112 + i % 3 * 114;
                const y = 100 + Math.floor(i / 3) * 68 + i % 3 * 12;
                if (!aboutReducedMotion.matches && i > Math.floor(reveal * 8)) return;
                rect(x - 4, y - 4, 108, 54, light);
                if (image.complete && image.naturalWidth) ctx.drawImage(image, x, y, 100, 46);
                pixelPerson(x + 73, y + 19, near);
                if (i === 0) {
                    rect(x + 9, y + 13, 12, 4, "#f4a8ae");
                    rect(x + 13, y + 9, 4, 12, "#f4a8ae");
                    rect(x + 28, y + 27, 35, 7, "#e3f6f7");
                    rect(x + 29, y + 34, 3, 6, "#e3f6f7");
                    rect(x + 59, y + 34, 3, 6, "#e3f6f7");
                } else if (i === 1) {
                    rect(x + 12, y + 11, 40, 25, "#affeec");
                    rect(x + 17, y + 16, 22, 2, near);
                    rect(x + 17, y + 16, 2, 14, near);
                    rect(x + 27, y + 25, 15, 2, near);
                } else if (i === 2) {
                    rect(x + 11, y + 25, 49, 4, light);
                    rect(x + 18, y + 14, 17, 11, near);
                    rect(x + 46, y + 10, 5, 15, light);
                    rect(x + 45, y + 8, 15, 3, light);
                } else if (i === 3) {
                    for (let tube = 0; tube < 3; tube++) {
                        rect(x + 14 + 12 * tube, y + 11, 6, 18, "#ddf9e6");
                        rect(x + 15 + 12 * tube, y + 19, 4, 9, light);
                    }
                } else {
                    rect(x + 14, y + 26, 46, 4, light);
                    rect(x + 20, y + 10, 25, 14, "#26324c");
                    rect(x + 23, y + 13, 19, 8, "#a4c9f2");
                }
            });
        } else if (index === 3) {
            for (const [x, y] of [[131, 170], [337, 143]]) {
                const float = Math.round(Math.sin(time / 1200 + x) * 3);
                rect(x - 44, y + float, 96, 11, light);
                rect(x - 34, y + 11 + float, 76, 9, near);
                rect(x - 22, y + 20 + float, 53, 9, far);
                if (x < 200) {
                    rect(x - 21, y - 24 + float, 17, 23, near);
                    rect(x + 2, y - 30 + float, 17, 29, near);
                    rect(x - 17, y - 19 + float, 9, 2, light);
                    rect(x + 6, y - 25 + float, 9, 2, light);
                } else building(x - 18, y + float, 39, 48, near, true);
            }
            const bridge = aboutReducedMotion.matches ? 15 : Math.floor(reveal * 15);
            for (let i = 0; i < bridge; i++) rect(178 + i * 8, 173 - Math.floor(i / 3) * 5, 7, 4, light);
        } else if (index === 4) {
            for (let i = 0; i < 6; i++) {
                const x = 125 + i % 3 * 107;
                const y = 145 + Math.floor(i / 3) * 53;
                rect(x, y + 19, 75, 5, near);
                rect(x + 2, y + 24, 5, 15, far);
                rect(x + 63, y + 24, 5, 15, far);
                rect(x + 40, y - 4, 24, 19, ink);
                rect(x + 43, y - 1, 18, 12, i % 2 ? light : "#9db8ff");
                rect(x + 45, y + 2, 6 + Math.floor(time / 600 + i) % 9, 2, near);
                rect(x + 48, y + 15, 8, 4, ink);
                pixelPerson(x + 14, y + 1, far, true);
                ctx.fillStyle = light;
                ctx.font = "10px monospace";
                ctx.fillText(i % 2 ? "</>" : "{ }", x + 39, y - 10);
            }
        } else {
            for (let i = 0; i < 8; i++) building(117 + i * 45, 252, 36, 36 + (i * 31) % 101, near, true);
        }
    });

    layer(1, () => {
        for (let i = 0; i < 10; i++) {
            const x = i * 54 - 9;
            const height = 10 + (i * 7) % 33;
            rect(x, 284 - height, 38, height + 34, ink);
            rect(x + 4, 282 - height, 22, 3, near);
            if (i % 3 === 1) {
                rect(x + 32, 258, 3, 30, near);
                rect(x + 28, 257, 11, 3, light);
            }
        }
        if (index === 5) {
            for (let i = 0; i < 9; i++) rect(290 - i * 7, 226 + i * 8, 14 + i * 8, 3, light);
        }
    });

    if (index > 0 && !aboutReducedMotion.matches) {
        const previousSky = palettes[index - 1][0];
        for (let col = 0; col < 30; col++) {
            for (let row = 0; row < 5; row++) {
                const threshold = (row + (col * 7 % 9) / 4) / 7;
                if (reveal < threshold) rect(col * 16, row * 12, 16, 12, previousSky);
                else if (reveal - threshold < .14 && (row + col) % 2 === 0) rect(col * 16, row * 12, 4, 4, previousSky);
            }
        }
    }
}

const aboutScenes = aboutChapters.map((chapter, index) => ({
    chapter, index, context: chapter.querySelector("canvas").getContext("2d")
}));
const visibleAboutScenes = new Set();
let aboutFrame = 0;
let aboutPointer = null;

function queueAboutFrame() {
    if (!aboutFrame && !about.hidden) aboutFrame = requestAnimationFrame(updateAboutScenes);
}

function updateAboutScenes(time) {
    aboutFrame = 0;
    if (about.hidden) return;
    const reduced = aboutReducedMotion.matches;
    const daytime = document.documentElement.dataset.theme === "light";
    const focusLine = innerHeight * .48;
    const page = about.getBoundingClientRect();
    aboutProgress.value = Math.max(0, Math.min(1, -page.top / Math.max(1, page.height - innerHeight)));
    let active = 0;
    aboutScenes.forEach((scene) => {
        const bounds = scene.chapter.getBoundingClientRect();
        if (bounds.top <= focusLine) active = scene.index;
        if (!visibleAboutScenes.has(scene)) return;
        const reveal = Math.min(1, Math.max(0, (innerHeight - bounds.top) / (innerHeight * .78)));
        const parallax = reduced ? 0 : Math.max(-38, Math.min(38, (focusLine - bounds.top - bounds.height / 2) * .12));
        const canvasBounds = scene.context?.canvas.getBoundingClientRect();
        const pointer = !reduced && aboutPointer && canvasBounds && bounds.top <= aboutPointer.y && bounds.bottom >= aboutPointer.y
            ? { x: (aboutPointer.x - canvasBounds.left) * 480 / canvasBounds.width, y: (aboutPointer.y - canvasBounds.top) * 300 / canvasBounds.height }
            : null;
        drawAboutScene(scene, parallax, reveal, reduced ? 0 : time, pointer, daytime);
        scene.chapter.style.setProperty("--about-reveal", reduced ? 1 : reveal);
    });
    aboutLinks.forEach((link, index) => {
        if (index === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    });
    if (!reduced && visibleAboutScenes.size) queueAboutFrame();
}

const aboutObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
        const scene = aboutScenes.find(({ chapter }) => chapter === entry.target);
        if (entry.isIntersecting) {
            visibleAboutScenes.add(scene);
            if (scene.index === 2 && !aboutWorkplaces[0].hasAttribute("src")) {
                updateAboutWorkplaces();
            }
        } else {
            visibleAboutScenes.delete(scene);
        }
        scene.chapter.classList.toggle("is-visible", entry.isIntersecting);
    }
    queueAboutFrame();
});
aboutScenes.forEach(({ chapter }) => aboutObserver.observe(chapter));

window.addEventListener("scroll", queueAboutFrame, { passive: true });
window.addEventListener("resize", queueAboutFrame);
aboutReducedMotion.addEventListener("change", queueAboutFrame);
new MutationObserver(() => {
    if (aboutWorkplaces[0].hasAttribute("src")) updateAboutWorkplaces();
    queueAboutFrame();
}).observe(document.documentElement, { attributeFilter: ["data-theme"] });
about.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch" && !aboutReducedMotion.matches) aboutPointer = { x: event.clientX, y: event.clientY };
});
about.addEventListener("pointerleave", () => { aboutPointer = null; });
aboutWorkplaces.forEach((image) => image.addEventListener("load", queueAboutFrame));

document.querySelector("#about-counsellor").addEventListener("click", () => {
    const launcher = document.querySelector(".counselor-launch");
    if (launcher.getAttribute("aria-expanded") !== "true") launcher.click();
    else document.querySelector("#counselor-panel").focus();
});
