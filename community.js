const creatorRoster = document.querySelector("#creator-roster");
const creatorProfile = document.querySelector("#creator-profile");
const creatorCounter = document.querySelector("#creator-counter");
const placeholderAvatar = "art/team/placeholder.svg";

function creatorAvatar(member) {
    const image = document.createElement("img");
    image.className = "creator-avatar";
    image.alt = "";
    image.width = image.height = 160;
    image.addEventListener("error", () => { image.src = placeholderAvatar; }, { once: true });
    image.src = member.avatar || placeholderAvatar;
    return image;
}

function creatorText(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
}

let selectedCreator = 0;
const creatorChoices = teamMembers.map((member, index) => {
    const label = document.createElement("label");
    label.style.setProperty("--creator-accent", member.accentColor);
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "creator";
    radio.id = member.id;
    radio.className = "sr-only";
    radio.addEventListener("change", () => selectCreator(index));
    label.append(radio, creatorAvatar(member), creatorText("span", member.displayName || `Player ${member.playerNumber}`));
    creatorRoster.append(label);
    return radio;
});

function selectCreator(index) {
    selectedCreator = (index + teamMembers.length) % teamMembers.length;
    const member = teamMembers[selectedCreator];
    creatorChoices[selectedCreator].checked = true;
    creatorCounter.textContent = `${member.playerNumber} / ${String(teamMembers.length).padStart(2, "0")}`;
    creatorProfile.style.setProperty("--creator-accent", member.accentColor);

    const details = document.createElement("div");
    details.append(
        creatorText("h2", member.displayName || `Player ${member.playerNumber}`),
        creatorText("p", member.role || "Role locked"),
        creatorText("p", member.bio || "Profile coming soon")
    );
    for (const [heading, values] of [["Special abilities", member.skills], ["Quest contributions", member.contributions]]) {
        details.append(creatorText("h3", heading));
        if (values.length) {
            const list = document.createElement("ul");
            list.append(...values.map((value) => creatorText("li", value)));
            details.append(list);
        } else {
            details.append(creatorText("p", "To be revealed"));
        }
    }
    if (member.careerInterest) details.append(creatorText("h3", "Career interests"), creatorText("p", member.careerInterest));
    if (member.motto) details.append(creatorText("blockquote", member.motto));

    const links = document.createElement("div");
    links.className = "community-actions";
    for (const [name, url] of Object.entries(member.socials)) {
        if (!url) continue;
        let parsed;
        try { parsed = new URL(url); } catch { continue; }
        if (!["https:", "http:"].includes(parsed.protocol)) continue;
        const link = creatorText("a", { instagram: "Instagram", linkedin: "LinkedIn", github: "GitHub", portfolio: "Portfolio" }[name] || name);
        link.href = parsed.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        links.append(link);
    }
    if (links.childElementCount) details.append(creatorText("h3", "Connect"), links);
    creatorProfile.replaceChildren(creatorAvatar(member), details);
}

document.querySelector("#creator-prev").addEventListener("click", () => selectCreator(selectedCreator - 1));
document.querySelector("#creator-next").addEventListener("click", () => selectCreator(selectedCreator + 1));
selectCreator(0);

const aboutCloudMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

for (const chapter of document.querySelectorAll("#about-public .about-chapter")) {
    const cloudscape = document.createElement("div");
    cloudscape.className = "about-cloudscape";
    cloudscape.setAttribute("aria-hidden", "true");
    const clouds = Array.from({ length: 3 }, () => {
        const cloud = document.createElement("span");
        cloud.className = "about-cloud";
        cloudscape.append(cloud);
        return cloud;
    });
    chapter.prepend(cloudscape);

    chapter.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch" || aboutCloudMotion.matches) return;
        const bounds = cloudscape.getBoundingClientRect();
        const mouseX = event.clientX - bounds.left;
        const mouseY = event.clientY - bounds.top;
        const offsets = clouds.map((cloud) => {
            const x = cloud.offsetLeft - mouseX;
            const y = cloud.offsetTop - mouseY;
            const distance = Math.hypot(x, y);
            const range = Math.max(125, cloud.offsetWidth * .66);
            const force = Math.max(0, 1 - distance / range);
            return distance ? [x / distance * force * 64, y / distance * force * 42] : [0, -42];
        });
        clouds.forEach((cloud, index) => {
            cloud.style.setProperty("--cloud-x", `${offsets[index][0]}px`);
            cloud.style.setProperty("--cloud-y", `${offsets[index][1]}px`);
        });
    });

    chapter.addEventListener("pointerleave", () => {
        clouds.forEach((cloud) => {
            cloud.style.removeProperty("--cloud-x");
            cloud.style.removeProperty("--cloud-y");
        });
    });
}
