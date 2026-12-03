import { cp, mkdir, writeFile } from "node:fs/promises";

// The browser uses these public values for the FuturiSIM Supabase project.
const supabaseConfig = {
    url: "https://jsbyeynieufbfapzkasu.supabase.co",
    key: "sb_publishable_NMw_wab459k2AO8MJg3eAQ_cefrcnL7"
    };

const output = new URL("../dist/", import.meta.url);
await mkdir(output, { recursive: true });
for (const entry of [
    "index.html", "career-life.html", "app.js", "career-details.js", "explorer.js", "roadmap.js",
    "community.js", "about.js", "team-members.js", "community.css", "counselor.js", "counselor.css",
    "styles.css", "explorer.css", "landing.css", "language-switch.css", "art"
]) {
    await cp(new URL(`../${entry}`, import.meta.url), new URL(entry, output), {
        recursive: true,
        filter: (source) => !source.endsWith("/.DS_Store")
    });
}
await writeFile(
    new URL("supabase-config.js", output),
    `window.futurisimSupabase = ${JSON.stringify(supabaseConfig)};\n`
);

for (const route of ["about", "team"]) {
    await mkdir(new URL(`${route}/`, output), { recursive: true });
    await cp(new URL("index.html", output), new URL(`${route}/index.html`, output));
}
