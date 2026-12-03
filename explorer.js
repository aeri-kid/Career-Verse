// Presentation metadata keyed by existing Supabase category IDs.
const categoryWorlds = {
    1: { art: "technology", description: "Build software, protect systems, and turn data into discoveries." },
    2: { art: "business", description: "Guide organizations through financial, legal, and strategic decisions." },
    3: { art: "creative", description: "Shape experiences, spaces, and stories that people remember." },
    4: { art: "health", description: "Care for people and investigate the science behind better health." },
    5: { art: "engineering", description: "Design, build, and improve the systems our world runs on." },
    6: { art: "society", description: "Teach, inform, and help communities make better decisions." }
};

let careerCategories = [];
let selectedCategoryId = null;
let comparisonSelection = [];

function categoriesFromCareers(catalog) {
    const categories = new Map(catalog.filter(({ categoryId }) => categoryId)
        .map(({ categoryId, category }) => [categoryId, { id: categoryId, name: category }]));
    return [...categories.values()].sort((a, b) => Number(a.id) - Number(b.id));
}

function worldArt(categoryId) {
    return categoryWorlds[categoryId]?.art || "technology";
}

function cityArtSource(world) {
    return document.documentElement.dataset.theme === "light"
        ? `art/day/${world}.svg`
        : `art/${world}.png`;
}

function salaryAvailable(salary) {
    return Number.isFinite(salary?.entry) || Number.isFinite(salary?.senior);
}

function salaryRange(career) {
    const { entry, senior } = career.salary || {};
    return `<div class="world-salaries">${[["Lowest income", entry], ["Highest income", senior]].map(([label, amount]) =>
        `<div><small>${escapeHTML(t(label))}</small><strong>${escapeHTML(formatSalary(amount))}</strong></div>`
    ).join("")}</div>`;
}

function careerFacts(career) {
    const facts = [
        ["Responsibilities", career.responsibilities],
        ["Skills", career.skills],
        ["Education pathway", career.path],
        ["Work environment", career.environment]
    ];
    return `<dl class="career-facts">${facts.map(([label, value]) =>
        `<div><dt>${escapeHTML(t(label))}</dt><dd>${escapeHTML(value || t("Not listed"))}</dd></div>`
    ).join("")}</dl>`;
}

function renderCareers() {
    const category = careerCategories.find(({ id }) => id === selectedCategoryId);
    const note = document.querySelector("#career-data-note");
    const messages = {
        loading: "Connecting to the career database...",
        empty: "No career rows are visible to this signed-in account. Check the careers data and its RLS SELECT policy. Showing sample careers.",
        error: "Could not load careers from the database: %error% Showing sample careers."
    };
    note.hidden = careerDataState === "ready";
    note.textContent = note.hidden ? "" : t(messages[careerDataState], { error: careerDataError });

    document.querySelector("#world-heading").hidden = Boolean(category);
    document.querySelector("#category-detail").hidden = !category;
    const grid = document.querySelector("#category-grid");
    grid.hidden = Boolean(category);
    const salaryList = document.querySelector("#all-salaries");
    salaryList.hidden = Boolean(category) || careerDataState === "loading" || !careers.length;
    if (!salaryList.hidden) {
        const sortedCareers = [...careers].sort((a, b) => a.name.localeCompare(b.name, currentLanguage));
        document.querySelector("#all-salary-rows").innerHTML = sortedCareers.map(({ name, salary }) =>
            `<tr>
                <th scope="row">${escapeHTML(name)}</th>
                <td>${escapeHTML(formatSalary(salary?.entry))}</td>
                <td>${escapeHTML(formatSalary(salary?.senior))}</td>
            </tr>`
        ).join("");
    }
    if (category) {
        renderCategory(category);
    } else {
        grid.innerHTML = careerCategories.map(({ id, name }) => {
            const count = careers.filter((career) => career.categoryId === id).length;
            return `<article class="world-tile" data-world="${worldArt(id)}">
                <img class="world-tile-art" data-city-art="${worldArt(id)}" src="${cityArtSource(worldArt(id))}" alt="" width="192" height="88">
                <div class="world-tile-body">
                    <h2>${escapeHTML(name)}</h2>
                    <p>${escapeHTML(t(categoryWorlds[id]?.description || "Discover the careers in this category."))}</p>
                    <div class="world-tile-actions"><span>${escapeHTML(t(count === 1 ? "%count% career" : "%count% careers", { count }))}</span>
                        <button class="world-button" type="button" data-category="${escapeHTML(id)}" aria-label="${escapeHTML(t("Explore %category%", { category: name }))}">${escapeHTML(t("Explore category"))}</button>
                    </div>
                </div>
            </article>`;
        }).join("");
    }
    syncComparisonButtons();
}

function renderCategory(category) {
    const breadcrumb = document.querySelector("#category-breadcrumb");
    breadcrumb.innerHTML = `<button type="button" data-category-home>${escapeHTML(t("Home"))}</button>
        <span aria-hidden="true">/</span><button type="button" data-all-categories>${escapeHTML(t("Career Explorer"))}</button>
        <span aria-hidden="true">/</span><span aria-current="page">${escapeHTML(category.name)}</span>`;
    const banner = document.querySelector("#category-banner");
    banner.dataset.world = worldArt(category.id);
    banner.innerHTML = `<img data-city-art="${worldArt(category.id)}" src="${cityArtSource(worldArt(category.id))}" alt="" width="192" height="88">
        <div><h1 id="category-title" tabindex="-1">${escapeHTML(category.name)}</h1>
        <p>${escapeHTML(t(categoryWorlds[category.id]?.description || "Discover the careers in this category."))}</p></div>`;
    renderCategoryCareers();
}

function renderCategoryCareers() {
    const query = document.querySelector("#career-search").value.trim().toLowerCase();
    const sortBySalary = document.querySelector("#salary-sort").value === "salary";
    const requireSalary = document.querySelector("#salary-filter").checked;
    const matches = careers.filter((career) => career.categoryId === selectedCategoryId
        && [career.name, career.description, career.skills].join(" ").toLowerCase().includes(query)
        && (!requireSalary || salaryAvailable(career.salary)));
    matches.sort((a, b) => {
        if (sortBySalary) {
            const aSalary = a.salary?.senior ?? -Infinity;
            const bSalary = b.salary?.senior ?? -Infinity;
            if (aSalary !== bSalary) return bSalary - aSalary;
        }
        return a.name.localeCompare(b.name);
    });

    const grid = document.querySelector("#career-grid");
    const flippedIds = new Set(Array.from(grid.querySelectorAll(".is-flipped"), (card) => card.dataset.career));
    grid.innerHTML = matches.map((career) => renderCareerCard(career, flippedIds.has(career.id))).join("");
    document.querySelector("#career-count").textContent = t(matches.length === 1 ? "%count% career" : "%count% careers", { count: matches.length });
    document.querySelector("#career-empty").hidden = matches.length > 0;
    syncComparisonButtons();
}

function renderCareerCard(career, flipped) {
    const id = escapeHTML(career.id);
    const name = escapeHTML(career.name);
    const art = worldArt(career.categoryId);
    const variant = (Number(career.id) || career.slug.length) % 6;
    const category = escapeHTML(career.category);
    return `<article class="collectible-card${flipped ? " is-flipped" : ""}" data-world="${art}" data-career="${id}" aria-label="${name}">
        <div class="collectible-turn">
            <div class="collectible-face collectible-front"${flipped ? ' inert aria-hidden="true"' : ""}>
                <div class="collectible-art">
                    <img data-city-art="${art}" src="${cityArtSource(art)}" alt="" width="192" height="88">
                    <span class="career-sprite" data-sprite="${art}" style="--sprite-position: ${variant * 20}%;" aria-hidden="true"></span>
                </div>
                <div class="collectible-front-copy"><span class="world-category">${category}</span><h2>${name}</h2>${salaryRange(career)}</div>
            </div>
            <div class="collectible-face collectible-back" id="details-${id}" tabindex="0" aria-label="${escapeHTML(t("Details for %career%", { career: career.name }))}"${flipped ? "" : ' inert aria-hidden="true"'}>
                <h2>${name}</h2>
                ${career.description ? `<p>${escapeHTML(career.description)}</p>` : ""}
                ${careerFacts(career)}
            </div>
        </div>
        <div class="collectible-actions">
            <button type="button" class="world-button" data-flip aria-expanded="${flipped}" aria-controls="details-${id}"><span aria-hidden="true">↻</span> <span data-flip-label>${escapeHTML(t(flipped ? "Show front" : "Flip card"))}</span></button>
            <button type="button" class="world-button world-button-secondary" data-compare-career="${id}" aria-pressed="false">${escapeHTML(t("Add to comparison"))}</button>
        </div>
    </article>`;
}

function selectCategory(id, search = "") {
    selectedCategoryId = id;
    document.querySelector("#career-search").value = search;
    document.querySelector("#salary-filter").checked = false;
    document.querySelector("#career-grid").replaceChildren();
    renderCareers();
    document.querySelector(id ? "#category-title" : "#explorer-title")?.focus();
}

function flipCareerCard(button) {
    const card = button.closest(".collectible-card");
    const flipped = card.classList.toggle("is-flipped");
    for (const [selector, hidden] of [[".collectible-front", flipped], [".collectible-back", !flipped]]) {
        const face = card.querySelector(selector);
        face.inert = hidden;
        if (hidden) face.setAttribute("aria-hidden", "true");
        else face.removeAttribute("aria-hidden");
        if (!hidden) face.scrollTop = 0;
    }
    if (flipped) card.querySelector(".collectible-back").focus({ preventScroll: true });
    button.setAttribute("aria-expanded", String(flipped));
    button.querySelector("[data-flip-label]").textContent = t(flipped ? "Show front" : "Flip card");
}

function restoreComparison(userId) {
    comparisonSelection = [];
    if (!userId) return;
    try {
        const saved = JSON.parse(localStorage.getItem(`careerverse-comparison:${userId}`));
        if (Array.isArray(saved)) comparisonSelection = [...new Set(saved.filter((id) => typeof id === "string"))].slice(0, 3);
    } catch {
        // Keep selections in memory if storage is blocked or contains invalid data.
    }
}

function toggleComparisonCareer(id) {
    if (!careers.some((career) => career.id === id)) return;
    if (comparisonSelection.includes(id)) {
        comparisonSelection = comparisonSelection.filter((selected) => selected !== id);
    } else if (comparisonSelection.length < 3) {
        comparisonSelection.push(id);
    } else {
        showToast(t("You can compare up to three careers. Remove one to add another."), true);
        return;
    }

    if (activeUser) {
        try {
            localStorage.setItem(`careerverse-comparison:${activeUser.id}`, JSON.stringify(comparisonSelection));
        } catch {
            // Current selections remain available in memory.
        }
    }
    renderComparison();
}

function syncComparisonButtons() {
    document.querySelectorAll("[data-compare-career]").forEach((button) => {
        const selected = comparisonSelection.includes(button.dataset.compareCareer);
        button.setAttribute("aria-pressed", String(selected));
        const label = t(selected ? "Added to comparison" : "Add to comparison");
        button.textContent = label;
        button.setAttribute("aria-label", `${label} · ${button.closest("article").getAttribute("aria-label")}`);
    });
}

function getComparisonCareers() {
    return comparisonSelection.map((id) => careers.find((career) => career.id === id)).filter(Boolean);
}

function renderComparisonTray(selected) {
    const tray = document.querySelector("#comparison-tray");
    const active = !document.querySelector("#explorer-page").hidden || !document.querySelector("#comparison-page").hidden;
    tray.hidden = !document.querySelector("#onboarding-page").hidden || (!active && selected.length === 0);
    tray.innerHTML = `<div class="tray-heading"><strong>${escapeHTML(t("Comparison tray"))}</strong> <span role="status">${escapeHTML(t("%count% of 3 selected", { count: selected.length }))}</span></div>
        <ul class="tray-items">${selected.map(({ id, name }) => `<li>${escapeHTML(name)} <button class="tray-remove" type="button" data-remove-career="${escapeHTML(id)}" aria-label="${escapeHTML(t("Remove %career%", { career: name }))}">×</button></li>`).join("")}</ul>
        <button type="button" class="world-button" data-view-comparison${selected.length < 2 ? " disabled" : ""}>${escapeHTML(t("Compare careers"))}</button>`;
}

function renderComparison() {
    const selected = getComparisonCareers();
    const picker = document.querySelector("#comparison-career");
    const previousValue = picker.value;
    const available = careers.filter(({ id }) => !comparisonSelection.includes(id));
    picker.innerHTML = `<option value="">${escapeHTML(t("Choose a career"))}</option>` + available.map(({ id, name }) =>
        `<option value="${escapeHTML(id)}">${escapeHTML(name)}</option>`
    ).join("");
    if (available.some(({ id }) => id === previousValue)) picker.value = previousValue;
    const pickerDisabled = comparisonSelection.length >= 3 || !available.length;
    picker.disabled = pickerDisabled;
    document.querySelector("#comparison-picker button").disabled = pickerDisabled || !picker.value;

    const results = document.querySelector("#comparison-results");
    results.dataset.columns = String(selected.length);
    if (selected.length > 1) results.tabIndex = 0;
    else results.removeAttribute("tabindex");
    results.innerHTML = selected.length ? selected.map(renderComparisonCard).join("") :
        `<p class="comparison-placeholder">${escapeHTML(t("Add careers from the Explorer or the menu above."))}</p>`;
    renderComparisonSummary(selected);
    syncComparisonAnalysis(selected);
    renderComparisonTray(selected);
    syncComparisonButtons();
}

const analysisButton = document.querySelector("#comparison-analyse");
const analysisStatus = document.querySelector("#comparison-analysis-status");
const analysisReply = document.querySelector("#comparison-analysis-reply");
let analysisKey;
let analysisRequest;

function syncComparisonAnalysis(selected) {
    const key = JSON.stringify([activeUser?.id, currentLanguage, selected.map(({ id, name, path, responsibilities, environment }) =>
        [id, name, path, responsibilities, environment])]);
    if (key === analysisKey) return;
    analysisKey = key;
    analysisRequest?.abort();
    analysisRequest = null;
    analysisButton.disabled = !activeUser || selected.length < 2;
    analysisReply.textContent = "";
    analysisStatus.textContent = t(selected.length < 2
        ? "Select at least two careers for an analysis."
        : "Compare education, pay in Myanmar, work demands, and job demand.");
}

function comparisonFallback(selected) {
    const list = (field) => selected.map((career) => `${career.name} — ${career[field] || t("Not listed")}`).join("\n");
    return [
        `${t("Education pathway")}\n${list("path")}`,
        `${t("Myanmar salary")}\n${t("The listed USD salaries are for the U.S. Check current Myanmar company job listings for local MMK pay.")}`,
        `${t("Work demands")}\n${list("responsibilities")}`,
        `${t("Popularity and demand")}\n${t("Compare similar Myanmar vacancies over the same period to gauge hiring demand. Job listings alone don’t measure career popularity.")}`
    ].join("\n\n");
}

async function analyseCareers() {
    const selected = getComparisonCareers();
    if (selected.length < 2 || !activeUser || analysisRequest) return;
    const account = activeUser.id;
    const request = new AbortController();
    analysisRequest = request;
    analysisButton.disabled = true;
    analysisStatus.textContent = t("Analysing careers…");
    analysisReply.textContent = "";
    try {
        const { data } = await supabaseClient.auth.getSession();
        if (analysisRequest !== request) return;
        const session = data?.session;
        if (session?.user?.id !== account || !session.access_token) throw new Error("Session unavailable");
        const response = await fetch("/api/career-counselor", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
            body: JSON.stringify({
                language: currentLanguage,
                comparison: selected.map(({ name, path, responsibilities, environment }) => ({
                    name: String(name || "").slice(0, 120),
                    path: String(path || "").slice(0, 650),
                    responsibilities: String(responsibilities || "").slice(0, 650),
                    environment: String(environment || "").slice(0, 400)
                }))
            }),
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(22000)])
        });
        if (!response.ok) throw new Error("Analysis unavailable");
        const { reply } = await response.json();
        if (analysisRequest !== request) return;
        if (typeof reply !== "string" || !reply.trim()) throw new Error("Empty analysis");
        analysisReply.textContent = reply;
        analysisStatus.textContent = "";
    } catch {
        if (analysisRequest !== request) return;
        analysisStatus.textContent = t("Live AI is unavailable. Here’s a comparison based on the career cards.");
        analysisReply.textContent = comparisonFallback(selected);
    } finally {
        if (analysisRequest === request) {
            analysisRequest = null;
            analysisButton.disabled = false;
        }
    }
}

function renderComparisonSummary(selected) {
    const summary = document.querySelector("#comparison-summary");
    summary.hidden = true;
    summary.textContent = "";
    if (selected.length < 2) return;

    const ranks = selected.map((career) => ({ career, highest: career.salary?.senior }));
    if (ranks.some(({ highest }) => !Number.isFinite(highest))) return;
    ranks.sort((a, b) => b.highest - a.highest);
    if (ranks[0].highest === ranks[1].highest) return;

    summary.textContent = t("%career% has the highest listed maximum income in USD.", {
        career: ranks[0].career.name
    });
    summary.hidden = false;
}

function renderComparisonCard(career) {
    return `<article class="world-comparison-card" data-world="${worldArt(career.categoryId)}">
        <span class="world-category">${escapeHTML(career.category)}</span>
        <h2>${escapeHTML(career.name)}</h2>
        ${salaryRange(career)}
        ${career.description ? `<p>${escapeHTML(career.description)}</p>` : ""}
        ${careerFacts(career)}
    </article>`;
}

function initExplorer() {
    analysisButton.addEventListener("click", analyseCareers);
    document.querySelector("#category-grid").addEventListener("click", (event) => {
        const button = event.target.closest("[data-category]");
        if (button) selectCategory(button.dataset.category);
    });
    document.querySelector("#category-breadcrumb").addEventListener("click", (event) => {
        if (event.target.closest("[data-all-categories]")) {
            const previous = selectedCategoryId;
            selectCategory(null);
            Array.from(document.querySelectorAll("[data-category]")).find((button) => button.dataset.category === previous)?.focus();
        }
        if (event.target.closest("[data-category-home]")) {
            showPage("home");
            document.querySelector('[data-page-link="home"]').focus();
        }
    });
    document.querySelector("#career-search").addEventListener("input", renderCategoryCareers);
    for (const selector of ["#salary-sort", "#salary-filter"]) {
        document.querySelector(selector).addEventListener("change", renderCategoryCareers);
    }
    document.querySelector("#career-grid").addEventListener("click", (event) => {
        const flip = event.target.closest("[data-flip]");
        if (flip) flipCareerCard(flip);
        const compare = event.target.closest("[data-compare-career]");
        if (compare) toggleComparisonCareer(compare.dataset.compareCareer);
    });
    document.querySelector("#comparison-tray").addEventListener("click", (event) => {
        const remove = event.target.closest("[data-remove-career]");
        if (remove) {
            toggleComparisonCareer(remove.dataset.removeCareer);
            const tray = document.querySelector("#comparison-tray");
            const focus = tray.querySelector("[data-remove-career], [data-view-comparison]:enabled");
            (focus || document.querySelector(".page-view.active h1[tabindex]") || document.querySelector(".nav-link.active"))?.focus();
        }
        if (event.target.closest("[data-view-comparison]")) {
            showPage("comparison");
            document.querySelector("#comparison-title").focus();
        }
    });
    document.querySelector("#comparison-picker").addEventListener("submit", (event) => {
        event.preventDefault();
        const picker = document.querySelector("#comparison-career");
        const id = picker.value;
        if (!id) return;
        picker.value = "";
        toggleComparisonCareer(id);
        (picker.disabled ? document.querySelector("#comparison-title") : picker).focus();
    });
    document.querySelector("#comparison-career").addEventListener("change", (event) => {
        document.querySelector("#comparison-picker button").disabled = !event.target.value;
    });
}
