import { cp, mkdir, writeFile } from "node:fs/promises";

const env = process.env;
const configuredUrl = (env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "").trim();
const configuredKey = (
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || ""
).trim();

// These public values identify the default project and are included in the browser build.
const { url, key } = configuredUrl || configuredKey
    ? { url: configuredUrl, key: configuredKey }
    : {
        url: "https://jsbyeynieufbfapzkasu.supabase.co",
        key: "sb_publishable_NMw_wab459k2AO8MJg3eAQ_cefrcnL7"
    };

function isPublicKey(value) {
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(value)) return true;
    const parts = value.split(".");
    if (parts.length !== 3 || !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))) return false;
    try {
        return JSON.parse(Buffer.from(parts[1], "base64url")).role === "anon";
    } catch {
        return false;
    }
}

if (!URL.canParse(url) || new URL(url).protocol !== "https:" || !isPublicKey(key)) {
    throw new Error("Supabase environment overrides require both an HTTPS project URL and a publishable (or legacy anon) key.");
}

const output = new URL("../dist/", import.meta.url);
await mkdir(output, { recursive: true });
for (const entry of [
    "index.html", "career-life.html", "app.js", "career-details.js", "explorer.js",
    "styles.css", "explorer.css", "landing.css", "language-switch.css", "art"
]) {
    await cp(new URL(`../${entry}`, import.meta.url), new URL(entry, output), {
        recursive: true,
        filter: (source) => !source.endsWith("/.DS_Store")
    });
}
await writeFile(
    new URL("supabase-config.js", output),
    `window.futurisimSupabase = ${JSON.stringify({ url, key })};\n`
);
