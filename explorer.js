// Presentation metadata keyed by existing Supabase category IDs.
const categoryWorlds = {
    1: { art: "technology", description: "Build software, protect systems, and turn data into discoveries." },
    2: { art: "business", description: "Guide organizations through financial, legal, and strategic decisions." },
    3: { art: "creative", description: "Shape experiences, spaces, and stories that people remember." },
    4: { art: "health", description: "Care for people and investigate the science behind better health." },
    5: { art: "engineering", description: "Design, build, and improve the systems our world runs on." },
    6: { art: "society", description: "Teach, inform, and help communities make better decisions." }
};

let comparisonSelection = [];
let selectedCategoryId = null;
let explorerCatalog = null;
let explorerLoading = false;
let explorerRequest = 0;
let rankingsExpanded = false;
let marketData = null;
let marketLoading = false;

const careerSimulations = new Map([
    ["software-developers-1", "software"],
    ["physicians-and-surgeons-4", "hospital"]
]);

function resetExplorer() {
    explorerRequest += 1;
    explorerCatalog = null;
    explorerLoading = false;
    rankingsExpanded = false;
    renderRankings();
    selectedCategoryId = null;
    document.querySelector("#career-search").value = "";
    document.querySelector("#career-sort").value = "rank";
}

async function read(query) {
    try {
        return await query;
    } catch {
        return { error: true };
    }
}

async function loadMarketData() {
    if (!supabaseClient || marketLoading) return;
    marketLoading = true;
    renderRankings();
    const [rankings, sources] = await Promise.all([
        read(supabaseClient.from("job_demand_rankings").select("rank,job_field").eq("country", "Myanmar").eq("data_year", 2026).order("rank").limit(10)),
        read(supabaseClient.from("research_sources").select("id,name,url,notes").order("id"))
    ]);
    marketData = { rankings, sources };
    marketLoading = false;
    renderRankings();
}

async function loadExplorerCatalog() {
    const request = ++explorerRequest;
    explorerLoading = true;
    renderCareers();
    const [careerRows, categoryRows, mbtiRows] = await Promise.all([
        read(supabaseClient.from("careers").select("id,category_id,title,category_rank,description,demand_growth_pct,projection_start_year,projection_end_year,projection_geography,slug").order("category_id").order("category_rank")),
        read(supabaseClient.from("career_categories").select("id,name").order("id")),
        read(supabaseClient.from("category_mbti").select("category_id,mbti_type").order("mbti_type"))
    ]);
    if (request !== explorerRequest) return;

    const categories = (categoryRows.data || []).map(({ id, name }) => ({ id: String(id), name }));
    const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));
    const catalogCareers = (careerRows.data || []).map((row) =>
        catalogCareer(row, categoryNames.get(String(row.category_id))));
    explorerCatalog = {
        categories,
        careers: catalogCareers,
        mbti: mbtiRows.data || [],
        catalogError: Boolean(categoryRows.error || careerRows.error),
        mbtiError: Boolean(mbtiRows.error)
    };
    explorerLoading = false;
    renderCareers();
    renderComparison();
}

function catalogCareer(row, category) {
    return {
        id: `catalog:${row.id}`,
        categoryId: String(row.category_id),
        category,
        slug: row.slug,
        name: row.title,
        rank: row.category_rank,
        description: row.description,
        responsibilities: row.description,
        growth: row.demand_growth_pct,
        projectionStart: row.projection_start_year,
        projectionEnd: row.projection_end_year,
        geography: row.projection_geography,
        simulation: careerSimulations.get(row.slug)
    };
}

function worldArt(categoryId) {
    return categoryWorlds[categoryId]?.art || "technology";
}

function cityArtSource(world) {
    return document.documentElement.dataset.theme === "light"
        ? `art/day/${world}.svg`
        : `art/${world}.png`;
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
    const category = explorerCatalog?.categories.find(({ id }) => id === selectedCategoryId);
    const explorerLabel = escapeHTML(t("Career Explorer"));
    const breadcrumb = document.querySelector("#category-breadcrumb");
    breadcrumb.innerHTML = `<button type="button" data-category-home>${escapeHTML(t("Home"))}</button>
        <span aria-hidden="true">/</span>${category
        ? `<button type="button" data-all-categories>${explorerLabel}</button>
            <span aria-hidden="true">/</span><span aria-current="page">${escapeHTML(t(category.name))}</span>`
        : `<span aria-current="page">${explorerLabel}</span>`}`;
    document.querySelector("#explorer-overview").hidden = Boolean(category);
    document.querySelector("#category-detail").hidden = !category;
    if (category) {
        document.querySelector("#category-title").textContent = t(category.name);
        const categoryMbti = document.querySelector("#category-mbti");
        const relatedTypes = (explorerCatalog?.mbti || [])
            .filter(({ category_id }) => String(category_id) === category.id)
            .slice(0, 4)
            .map(({ mbti_type }) => mbti_type);
        categoryMbti.textContent = explorerCatalog?.mbtiError
            ? t("MBTI suggestions could not be loaded.")
            : `${t("Related MBTI types")}: ${relatedTypes.join(", ") || t("Not listed")}`;
        renderCategoryCareers();
        return;
    }

    const status = document.querySelector("#explorer-status");
    const catalog = explorerCatalog;
    status.textContent = explorerLoading ? t("Loading career categories…")
        : !catalog || catalog.catalogError ? t("Career categories could not be loaded.")
        : !catalog.categories.length ? t("No career categories are available.") : "";
    status.hidden = !status.textContent;
    document.querySelector("#explorer-retry").hidden = explorerLoading ||
        !(!catalog || catalog.catalogError || catalog.mbtiError);
    document.querySelector("#category-grid").innerHTML = catalog?.catalogError ? "" :
        (catalog?.categories || []).map((item) => renderCategoryCard(item,
            catalog.careers.filter(({ categoryId }) => categoryId === item.id).length)).join("");
}

function renderRankings() {
    const rankings = marketData?.rankings.data || [];
    const sources = (marketData?.sources.data || []).filter(({ url }) => /^https?:\/\//i.test(url));
    for (const prefix of ["market", "public-market"]) {
        const element = (part) => document.getElementById(`${prefix}-${part}`);
        const status = element("status");
        status.textContent = marketLoading ? t("Loading Myanmar rankings…")
            : !marketData || marketData.rankings.error ? t("Myanmar rankings could not be loaded.")
            : !rankings.length ? t("No Myanmar rankings are available.") : "";
        status.hidden = !status.textContent;
        element("table").hidden = !rankings.length;
        const toggle = element("toggle");
        element("rows").innerHTML = (toggle && !rankingsExpanded ? rankings.slice(0, 5) : rankings)
            .map(({ rank, job_field: field }) => `<tr>
                <td><span class="market-rank">${rank <= 3 ? `<span class="pixel-trophy" data-medal="${rank}" aria-hidden="true"></span>` : ""}${escapeHTML(rank)}</span></td>
                <th scope="row">${escapeHTML(field)}</th>
            </tr>`).join("");
        if (toggle) {
            toggle.hidden = rankings.length <= 5;
            toggle.setAttribute("aria-expanded", String(rankingsExpanded));
            toggle.textContent = t(rankingsExpanded ? "Show Top 5" : "View All Rankings");
        }

        element("references").hidden = !sources.length;
        element("sources").innerHTML = sources.map(({ name, url, notes }) =>
            `<li><a href="${escapeHTML(url)}">${escapeHTML(name)}</a>${notes ? ` — ${escapeHTML(notes)}` : ""}</li>`
        ).join("");
        const sourcesStatus = element("sources-status");
        sourcesStatus.hidden = !marketData?.sources.error;
        sourcesStatus.textContent = sourcesStatus.hidden ? "" : t("Research references could not be loaded.");
        status.closest(".market-leaderboard").querySelector("[data-market-retry]").hidden =
            !supabaseClient || marketLoading || !(marketData?.rankings.error || marketData?.sources.error);
    }
}

function renderCategoryCareers() {
    const query = document.querySelector("#career-search").value.trim().toLocaleLowerCase();
    const order = document.querySelector("#career-sort").value;
    const grid = document.querySelector("#career-grid");
    const flipped = new Set(Array.from(grid.querySelectorAll(".is-flipped"), (card) => card.dataset.career));
    const matches = explorerCatalog.careers.filter(({ categoryId, name, description }) =>
        categoryId === selectedCategoryId && [name, description].some((text) => text.toLocaleLowerCase().includes(query)));
    if (order === "growth") matches.sort((a, b) => b.growth - a.growth || a.rank - b.rank);
    else if (order === "name") matches.sort((a, b) => a.name.localeCompare(b.name, currentLanguage));
    else matches.sort((a, b) => a.rank - b.rank);
    grid.innerHTML = matches.map((career) => renderCareerCard(career, flipped.has(career.id))).join("");
    document.querySelector("#career-count").textContent = matches.length
        ? t(matches.length === 1 ? "%count% career" : "%count% careers", { count: matches.length })
        : t("No careers match that search. Try another keyword.");
    syncComparisonButtons();
}

// Preserve the existing category tiles and their artwork.
function renderCategoryCard({ id, name }, count) {
    const categoryName = t(name);
    return `<article class="world-tile" data-world="${worldArt(id)}">
        <img class="world-tile-art" data-city-art="${worldArt(id)}" src="${cityArtSource(worldArt(id))}" alt="" width="192" height="88">
        <div class="world-tile-body">
            <h2>${escapeHTML(categoryName)}</h2>
            <p>${escapeHTML(t(categoryWorlds[id]?.description || "Discover the careers in this category."))}</p>
            <div class="world-tile-actions"><span>${escapeHTML(t(count === 1 ? "%count% career" : "%count% careers", { count }))}</span>
                <button class="world-button" type="button" data-category="${escapeHTML(id)}" aria-label="${escapeHTML(t("Explore %category%", { category: categoryName }))}">${escapeHTML(t("Explore category"))}</button>
            </div>
        </div>
    </article>`;
}

function renderGrowth(career) {
    const tone = career.growth > 0 ? "positive" : career.growth < 0 ? "negative" : "zero";
    const growth = new Intl.NumberFormat(currentLanguage === "my" ? "my-MM" : "en", {
        style: "percent", signDisplay: "exceptZero"
    }).format(career.growth / 100);
    return `<div class="career-projection">
        <span>${escapeHTML(t("Projected employment growth"))}</span>
        <strong data-growth="${tone}">${escapeHTML(growth)}</strong>
        <small>${escapeHTML(career.geography)} · ${career.projectionStart}–${career.projectionEnd}</small>
    </div>`;
}

function renderCareerArt(career) {
    const art = worldArt(career.categoryId);
    const portrait = Number(career.id.split(":")[1]) - 1;
    const hasPortrait = Number.isInteger(portrait) && portrait >= 0 && portrait < 90;
    const position = hasPortrait
        ? `${(portrait % 10) * 100 / 9}% ${Math.floor(portrait / 10) * 100 / 8}%`
        : "0% 0%";
    return `<div class="collectible-art">
        <img data-city-art="${art}" src="${cityArtSource(art)}" alt="" width="192" height="88" loading="lazy">
        <span class="career-sprite" ${hasPortrait ? `data-career-portrait="${portrait + 1}"` : `data-sprite="${art}"`} style="--sprite-position: ${position};" aria-hidden="true"></span>
    </div>`;
}

function renderCareerCard(career, flipped) {
    const id = escapeHTML(career.id);
    const detailId = `details-${id}`;
    const name = escapeHTML(career.name);
    const art = worldArt(career.categoryId);
    const suggestions = explorerCatalog.mbti.filter(({ category_id }) => String(category_id) === career.categoryId)
        .map(({ mbti_type }) => mbti_type).join(", ");
    return `<article class="collectible-card${flipped ? " is-flipped" : ""}" data-world="${art}" data-career="${id}" tabindex="-1" aria-label="${name}">
        <div class="collectible-turn">
            <div class="collectible-face collectible-front"${flipped ? ' inert aria-hidden="true"' : ""}>
                ${renderCareerArt(career)}
                <div class="collectible-front-copy">
                    <span class="world-category">${escapeHTML(t("Category rank"))} #${career.rank}</span>
                    <h2>${name}</h2>
                    ${renderGrowth(career)}
                    <button type="button" class="world-button world-button-secondary" data-flip aria-expanded="${flipped}" aria-controls="${detailId}"><span aria-hidden="true">↻</span> ${escapeHTML(t("Flip card"))}</button>
                </div>
            </div>
            <div class="collectible-face collectible-back" id="${detailId}" tabindex="0" aria-label="${escapeHTML(t("Details for %career%", { career: career.name }))}"${flipped ? "" : ' inert aria-hidden="true"'}>
                <button type="button" class="world-button world-button-secondary" data-flip><span aria-hidden="true">↻</span> ${escapeHTML(t("Flip Back"))}</button>
                <h2>${name}</h2>
                ${renderGrowth(career)}
                <p class="career-description">${escapeHTML(career.description)}</p>
                <p><strong>${escapeHTML(t("Category MBTI suggestions"))}</strong><br>${escapeHTML(suggestions || t(explorerCatalog.mbtiError ? "MBTI suggestions could not be loaded." : "Not listed"))}</p>
            </div>
        </div>
        <div class="collectible-actions">
            <button type="button" class="world-button world-button-secondary" data-compare-career="${id}" aria-pressed="false">${escapeHTML(t("Add to comparison"))}</button>
            ${roadmapButton(career, "View Career Roadmap")}
            ${career.simulation ? `<button type="button" class="world-button" data-simulation="${career.simulation}">${escapeHTML(t("Play Simulation"))}</button>` : ""}
        </div>
    </article>`;
}

function selectCategory(id, careerId) {
    const previous = selectedCategoryId;
    selectedCategoryId = id;
    document.querySelector("#career-search").value = "";
    document.querySelector("#career-sort").value = "rank";
    document.querySelector("#career-grid").replaceChildren();
    renderCareers();
    if (!document.querySelector("#category-detail").hidden) {
        const career = careerId && document.getElementById(`details-${careerId}`)?.closest(".collectible-card");
        if (career) {
            career.focus({ preventScroll: true });
            career.scrollIntoView({ block: "center" });
        } else {
            document.querySelector("#category-title").focus();
        }
    } else {
        const previousTile = [...document.querySelectorAll("[data-category]")].find((tile) => tile.dataset.category === previous);
        (previousTile || document.querySelector("#category-breadcrumb")).focus();
    }
}

function flipCareerCard(button) {
    const card = button.closest(".collectible-card");
    const flipped = card.classList.toggle("is-flipped");
    const front = card.querySelector(".collectible-front");
    const back = card.querySelector(".collectible-back");
    front.inert = flipped;
    back.inert = !flipped;
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
    front.querySelector("[data-flip]").setAttribute("aria-expanded", String(flipped));
    back.scrollTop = 0;
    (flipped ? back : front.querySelector("[data-flip]")).focus({ preventScroll: true });
}

function comparisonCatalog() {
    return [...(explorerCatalog?.careers || []), ...careers];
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
    const availableIds = new Set(comparisonCatalog().map((career) => career.id));
    if (!availableIds.has(id)) return;
    if (comparisonSelection.includes(id)) {
        comparisonSelection = comparisonSelection.filter((selected) => selected !== id);
    } else {
        const availableSelection = comparisonSelection.filter((selected) => availableIds.has(selected));
        if (availableSelection.length >= 3) {
            showToast(t("You can compare up to three careers. Remove one to add another."), true);
            return;
        }
        comparisonSelection = [...availableSelection, id];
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
    const catalog = comparisonCatalog();
    return comparisonSelection.map((id) => catalog.find((career) => career.id === id)).filter(Boolean);
}

function renderComparisonTray(selected) {
    const tray = document.querySelector("#comparison-tray");
    const explorerOpen = !document.querySelector("#explorer-page").hidden;
    const comparisonOpen = !document.querySelector("#comparison-page").hidden;
    tray.hidden = !document.querySelector("#onboarding-page").hidden || (!explorerOpen && !comparisonOpen && selected.length === 0);
    tray.innerHTML = `<div class="tray-heading"><strong>${escapeHTML(t("Comparison tray"))}</strong> <span role="status">${escapeHTML(t("%count% of 3 selected", { count: selected.length }))}</span></div>
        <ul class="tray-items">${selected.map(({ id, name }) => `<li>${escapeHTML(name)} <button class="tray-remove" type="button" data-remove-career="${escapeHTML(id)}" aria-label="${escapeHTML(t("Remove %career%", { career: name }))}">×</button></li>`).join("")}</ul>
        <button type="button" class="world-button" data-view-comparison${selected.length < 2 ? " disabled" : ""}>${escapeHTML(t("Compare careers"))}</button>`;
}

function renderComparison() {
    const selected = getComparisonCareers();
    const picker = document.querySelector("#comparison-career");
    const previousValue = picker.value;
    const catalog = explorerCatalog?.careers.length ? explorerCatalog.careers : careers;
    const available = catalog.filter(({ id }) => !comparisonSelection.includes(id));
    picker.innerHTML = `<option value="">${escapeHTML(t("Choose a career"))}</option>` + available.map(({ id, name }) =>
        `<option value="${escapeHTML(id)}">${escapeHTML(name)}</option>`
    ).join("");
    if (available.some(({ id }) => id === previousValue)) picker.value = previousValue;
    const pickerDisabled = selected.length >= 3 || !available.length;
    picker.disabled = pickerDisabled;
    document.querySelector("#comparison-picker button").disabled = pickerDisabled || !picker.value;

    const results = document.querySelector("#comparison-results");
    results.dataset.columns = String(selected.length);
    if (selected.length > 1) results.tabIndex = 0;
    else results.removeAttribute("tabindex");
    results.innerHTML = selected.length ? selected.map(renderComparisonCard).join("") :
        `<p class="comparison-placeholder">${escapeHTML(t("Add careers from the menu above."))}</p>`;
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
        ${career.geography ? renderGrowth(career) : salaryRange(career)}
        ${career.description ? `<p>${escapeHTML(career.description)}</p>` : ""}
        ${career.geography ? "" : careerFacts(career)}
    </article>`;
}

function initExplorer() {
    analysisButton.addEventListener("click", analyseCareers);
    document.querySelectorAll("[data-market-retry]").forEach((button) => button.addEventListener("click", loadMarketData));
    loadMarketData();
    document.querySelector("#explorer-retry").addEventListener("click", () => {
        if (supabaseClient && activeUser) loadExplorerCatalog();
    });
    document.querySelector("#market-toggle").addEventListener("click", () => {
        rankingsExpanded = !rankingsExpanded;
        renderRankings();
    });
    document.querySelector("#category-grid").addEventListener("click", (event) => {
        const button = event.target.closest("[data-category]");
        if (button) selectCategory(button.dataset.category);
    });
    document.querySelector("#category-detail [data-all-categories]").addEventListener("click", () => selectCategory(null));
    document.querySelector("#career-search").addEventListener("input", renderCategoryCareers);
    document.querySelector("#career-sort").addEventListener("change", renderCategoryCareers);
    document.querySelector("#career-grid").addEventListener("click", (event) => {
        const flip = event.target.closest("[data-flip]");
        if (flip) flipCareerCard(flip);
        const compare = event.target.closest("[data-compare-career]");
        if (compare) toggleComparisonCareer(compare.dataset.compareCareer);
        const simulation = event.target.closest("[data-simulation]");
        if (simulation) openGame(simulation.dataset.simulation);
    });
    document.querySelector("#category-breadcrumb").addEventListener("click", (event) => {
        if (event.target.closest("[data-all-categories]")) {
            selectCategory(null);
        }
        if (event.target.closest("[data-category-home]")) {
            showPage("home");
            document.querySelector('[data-page-link="home"]').focus();
        }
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
