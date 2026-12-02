import { cp, mkdir, writeFile } from "node:fs/promises";

const env = process.env;
const url = (env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "").trim();
const key = (
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || ""
).trim();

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
    throw new Error("Set a Supabase HTTPS project URL and publishable (or legacy anon) key in the build environment.");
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
