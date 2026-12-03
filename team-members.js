// Add approved public creator details here. Empty fields use the page placeholders.
const teamMembers = [
    { id: "player-001", playerNumber: "01", accentColor: "var(--primary)" },
    { id: "player-002", playerNumber: "02", accentColor: "var(--primary-hover)" },
    { id: "player-003", playerNumber: "03", accentColor: "var(--info)" },
    { id: "player-004", playerNumber: "04", accentColor: "var(--success)" },
    { id: "player-005", playerNumber: "05", accentColor: "var(--warning)" },
    { id: "player-006", playerNumber: "06", accentColor: "var(--error)" }
].map((member) => ({
    displayName: "",
    role: "",
    avatar: "",
    bio: "",
    contributions: [],
    skills: [],
    careerInterest: "",
    motto: "",
    socials: { instagram: null, linkedin: null, github: null, portfolio: null },
    ...member
}));
