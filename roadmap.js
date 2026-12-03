const roadmapDialog = document.querySelector("#career-roadmap");
const roadmapTitle = document.querySelector("#roadmap-title");
const roadmapStatus = document.querySelector("#roadmap-status");
const roadmapStages = document.querySelector("#roadmap-stages");
const roadmapRetry = document.querySelector("#roadmap-retry");
let activeRoadmap = null;

function roadmapButton(career, label) {
    return `<button type="button" class="world-button world-button-secondary" data-roadmap-career="${escapeHTML(career.id)}"
        data-roadmap-title="${escapeHTML(career.name)}" aria-haspopup="dialog">${escapeHTML(t(label))}</button>`;
}

function showRoadmap(button) {
    if (!activeUser || !supabaseClient) return;
    const careerId = button.dataset.roadmapCareer;
    if (!/^catalog:\d+$/.test(careerId)) return;
    roadmapTitle.textContent = button.dataset.roadmapTitle;
    button.focus({ preventScroll: true });
    roadmapDialog.showModal();
    roadmapDialog.querySelector(".roadmap-body").scrollTop = 0;
    loadRoadmap(careerId, button);
}

async function loadRoadmap(careerId, opener) {
    const request = { careerId, opener, accountId: activeUser.id, status: "loading" };
    activeRoadmap = request;
    renderRoadmap();
    try {
        const { data, error } = await supabaseClient.from("career_education_pathways")
            .select("*,careers!inner(id,title)")
            .eq("career_id", Number(careerId.split(":")[1]))
            .maybeSingle();
        if (error) throw error;
        request.pathway = data;
        request.status = data ? "ready" : "empty";
    } catch {
        request.status = "error";
    }
    if (activeRoadmap !== request || activeUser?.id !== request.accountId || !roadmapDialog.open) return;
    if (request.pathway) roadmapTitle.textContent = request.pathway.careers.title;
    renderRoadmap();
}

function renderRoadmap() {
    if (!activeRoadmap) return;
    const { pathway, status } = activeRoadmap;
    const messages = {
        loading: "Loading career roadmap…",
        empty: "An education pathway is unavailable for this career.",
        error: "The career roadmap could not be loaded."
    };
    roadmapStatus.textContent = messages[status] ? t(messages[status]) : "";
    roadmapStatus.hidden = !roadmapStatus.textContent;
    roadmapRetry.hidden = status !== "error";
    roadmapStages.setAttribute("aria-busy", String(status === "loading"));
    document.querySelector("#roadmap-scope").textContent = pathway?.guidance_scope || "";
    roadmapStages.innerHTML = pathway ? renderRoadmapStages(pathway) : "";
}

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-roadmap-career]");
    if (button) showRoadmap(button);
});
roadmapRetry.addEventListener("click", () => {
    if (activeRoadmap && activeUser) {
        roadmapDialog.querySelector(".roadmap-header button").focus();
        loadRoadmap(activeRoadmap.careerId, activeRoadmap.opener);
    }
});
roadmapDialog.addEventListener("close", () => {
    if (roadmapDialog.open) return;
    const opener = activeRoadmap?.opener;
    activeRoadmap = null;
    if (opener?.isConnected && activeUser) opener.focus({ preventScroll: true });
});

const roadmapRouteLabels = {
    postgraduate: "Postgraduate study",
    degree_or_skills: "Degree or skills-based route",
    degree_typical: "Degree is typical",
    vocational_or_skills: "Vocational or skills-based route",
    regulated: "Regulated profession"
};

function roadmapList(items, className = "", ordered = false) {
    if (!items.length) return "";
    const tag = ordered ? "ol" : "ul";
    return `<${tag} class="${className}">${items.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</${tag}>`;
}

function renderRoadmapStages(pathway) {
    const {
        school_subjects: subjects = [], focus_subjects: focus = [], education_route: education,
        experience_steps: experience = [], skills = [], certificates_and_licensing: qualifications,
        route_type: route
    } = pathway;
    const credentials = (qualifications || "").split(";").map((item) => item.trim()).filter(Boolean);
    const optional = credentials.filter((item) => /\boptional\b/i.test(item));
    const guidance = credentials.filter((item) => !optional.includes(item));
    const stages = [
        ["School Education", `
            ${subjects?.length ? `<h4>${escapeHTML(t("School subjects"))}</h4>${roadmapList(subjects, "roadmap-tags")}` : ""}
            ${focus?.length ? `<h4>${escapeHTML(t("Priority subjects"))}</h4>${roadmapList(focus, "roadmap-tags roadmap-priority")}` : ""}`],
        ["Further Education", `
            ${route ? `<h4>${escapeHTML(t(roadmapRouteLabels[route] || route))}</h4>` : ""}
            ${education ? `<p>${escapeHTML(education)}</p>` : ""}`],
        ["Skills & Qualifications", `
            ${skills?.length ? `<h4>${escapeHTML(t("Skills"))}</h4>${roadmapList(skills, "roadmap-tags")}` : ""}
            ${guidance.length ? `<h4>${escapeHTML(t("Qualifications and licensing to check"))}</h4>${roadmapList(guidance)}` : ""}
            ${optional.length ? `<h4>${escapeHTML(t("Optional certifications and training"))}</h4>${roadmapList(optional)}` : ""}`],
        ["Work Experience", roadmapList(experience || [], "roadmap-experience", true)]
    ];

    return stages.map(([title, content], stage) => `<li class="roadmap-stage">
        <span class="roadmap-level" aria-hidden="true">0${stage + 1}</span>
        <div>
            <h3>${escapeHTML(t(title))}</h3>
            ${content.trim() || `<p>${escapeHTML(t("No details listed for this stage."))}</p>`}
        </div>
    </li>`).join("");
}
