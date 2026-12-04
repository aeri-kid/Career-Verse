const creatorPage = document.querySelector("#team-public");
const creatorRoster = document.querySelector("#creator-roster");
const creatorProfile = document.querySelector("#creator-profile");
const creatorDialog = document.querySelector("#creator-dialog");
const creatorDialogProfile = document.querySelector("#creator-dialog-profile");
const creatorCounter = document.querySelector("#creator-counter");
const creatorLoading = document.querySelector("#creator-loading");
const creatorError = document.querySelector("#creator-error");
const creatorControls = document.querySelector("#creator-controls");
const creatorRetry = document.querySelector("#creator-retry");

const creatorSocials = {
    github: {
        label: "GitHub",
        icon: "M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 .1 2.29.77 3.27.44.1-.73.4-1.23.72-1.5-2.5-.29-5.13-1.26-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.78 10.78 0 0 1 5.64 0c2.15-1.45 3.09-1.15 3.09-1.15.61 1.55.23 2.69.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.28-5.14 5.56.4.35.77 1.03.77 2.08v3.08c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"
    },
    linkedin: {
        label: "LinkedIn",
        icon: "M20.5 2h-17C2.67 2 2 2.67 2 3.5v17c0 .83.67 1.5 1.5 1.5h17c.83 0 1.5-.67 1.5-1.5v-17c0-.83-.67-1.5-1.5-1.5ZM8 19H5V9h3v10ZM6.5 7.75a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-5.25c0-1.25-.5-2-1.5-2-1.05 0-1.5.78-1.5 2V19h-3V9h2.9v1.35A3.45 3.45 0 0 1 16 8.8c2.05 0 3 1.35 3 3.7V19Z"
    }
};

let creatorMembers = [];
let creatorChoices = [];
let selectedCreator = 0;
let creatorRequestPending = false;

function creatorAvatar(member) {
    const fallback = "art/team/placeholder.svg";
    const image = document.createElement("img");
    image.className = "creator-avatar";
    image.alt = "";
    image.width = image.height = 160;
    image.addEventListener("error", () => { image.src = fallback; }, { once: true });
    image.src = member.avatar || member.placeholderAvatar || fallback;
    return image;
}

function creatorText(tag, value, className) {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
}

function creatorHeading(message) {
    const heading = creatorText("h3", t(message));
    heading.dataset.i18n = message;
    return heading;
}

function creatorSkills(skills, asList) {
    const badges = document.createElement(asList ? "ul" : "span");
    badges.className = "creator-skills";
    badges.append(...skills.map((skill) => creatorText(asList ? "li" : "span", skill)));
    return badges;
}

function creatorSocialLink({ label, icon }, url) {
    const link = creatorText("a", label);
    const svgNamespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNamespace, "svg");
    const path = document.createElementNS(svgNamespace, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", icon);
    svg.append(path);
    link.prepend(svg);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
}

function renderCreatorProfile(container, member, modal = false) {
    const details = document.createElement("div");
    const name = creatorText("h2", member.name);
    if (modal) name.id = "creator-dialog-title";
    details.append(
        name,
        creatorText("p", member.role, "creator-role"),
        creatorText("p", member.introduction),
        creatorHeading("Special abilities"),
        creatorSkills(member.skills, true),
        creatorHeading("Quest contributions"),
        creatorText("p", member.contribution)
    );
    if (member.futureCareerInterest) {
        details.append(creatorHeading("Career interests"), creatorText("p", member.futureCareerInterest));
    }
    if (member.motto) details.append(creatorText("blockquote", member.motto));

    const links = document.createElement("div");
    links.className = "community-actions creator-socials";
    for (const [platform, social] of Object.entries(creatorSocials)) {
        const address = member.socials?.[platform];
        if (!address) continue;
        let url;
        try { url = new URL(address); } catch { continue; }
        if (url.protocol === "https:") links.append(creatorSocialLink(social, url.href));
    }
    if (links.childElementCount) details.append(creatorHeading("Connect"), links);

    container.style.setProperty("--creator-accent", member.profileColor);
    container.replaceChildren(creatorAvatar(member), details);
}

function selectCreator(index) {
    const total = creatorMembers.length;
    selectedCreator = (index + total) % total;
    creatorChoices.forEach((choice, position) => {
        if (position === selectedCreator) choice.setAttribute("aria-current", "true");
        else choice.removeAttribute("aria-current");
    });
    creatorCounter.textContent = `${String(selectedCreator + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    renderCreatorProfile(creatorProfile, creatorMembers[selectedCreator]);
}

function creatorCard(member, index) {
    const button = document.createElement("button");
    const name = creatorText("span", member.name, "creator-name");
    const role = creatorText("span", member.role, "creator-role");
    name.id = `creator-name-${member.id}`;
    role.id = `creator-role-${member.id}`;
    button.type = "button";
    button.style.setProperty("--creator-accent", member.profileColor);
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-labelledby", name.id);
    button.setAttribute("aria-describedby", role.id);
    button.append(creatorAvatar(member), name, role, creatorSkills(member.skills, false));
    button.addEventListener("click", () => {
        button.focus({ preventScroll: true });
        selectCreator(index);
        renderCreatorProfile(creatorDialogProfile, member, true);
        creatorDialog.style.setProperty("--creator-accent", member.profileColor);
        creatorDialog.showModal();
        creatorDialog.scrollTop = 0;
    });
    return button;
}

async function loadCreatorRoster(restoreFocus = false) {
    if (creatorMembers.length || creatorRequestPending) return;
    creatorRequestPending = true;
    creatorError.hidden = true;
    creatorLoading.hidden = false;
    try {
        const response = await fetch(new URL("teammember.json", document.baseURI));
        if (!response.ok) throw new Error("Unable to load team profiles");
        const members = await response.json();
        if (!Array.isArray(members) || !members.length) throw new Error("No team profiles");

        creatorChoices = members.map(creatorCard);
        creatorMembers = members;
        creatorRoster.replaceChildren(...creatorChoices);
        selectCreator(0);
        creatorProfile.hidden = creatorControls.hidden = false;
        if (restoreFocus && !creatorPage.hidden) creatorChoices[0].focus();
    } catch {
        creatorError.hidden = false;
        if (restoreFocus && !creatorPage.hidden) creatorRetry.focus();
    } finally {
        creatorLoading.hidden = true;
        creatorRequestPending = false;
    }
}

document.querySelector("#creator-prev").addEventListener("click", () => selectCreator(selectedCreator - 1));
document.querySelector("#creator-next").addEventListener("click", () => selectCreator(selectedCreator + 1));
creatorRetry.addEventListener("click", () => loadCreatorRoster(true));

function syncCreatorPage() {
    if (!creatorPage.hidden) loadCreatorRoster();
    else if (creatorDialog.open) creatorDialog.close();
}

new MutationObserver(syncCreatorPage).observe(creatorPage, { attributeFilter: ["hidden"] });
syncCreatorPage();
