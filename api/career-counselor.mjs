import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const model = "gpt-5.4-mini";
const topicRestriction = "This chatbot is dedicated to career and educational guidance. Please ask a question related to careers, education, or professional development.";
const instructions = `You are Career Counsellor, FuturiSIM's dedicated AI assistant for career guidance and educational counselling. Your purpose is to help students explore career opportunities, educational pathways, academic choices and professional development. Only respond to career-related and education-related questions, including professional development. Classify the latest request in context. For unrelated requests, set inScope to false and leave reply empty. The site will show this message: ${topicRestriction} Offer practical career exploration, education and skill-building suggestions in plain language. Ask at most one follow-up question. Keep replies brief and age-appropriate. Present options and trade-offs without choosing for the student or treating personality types as limits. Never ask for personal identifiers or contact information, and do not repeat private data. Do not invent local requirements, salaries, or guarantees. For sensitive requests, respond safely; if a student needs immediate help, set inScope to true and encourage reaching a trusted adult or local emergency services. Only refer to FuturiSIM tools as Job Explorer, Compare, and Mini-game. Write the reply field in plain text, without Markdown.`;

const unavailable = "Career Counsellor is temporarily unavailable. Please try again later.";
const wordLimitMessage = "Your message exceeds the 50-word limit. Please shorten your question and try again.";
const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed." });
    }

    const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.status(401).json({ error: "Sign-in required." });

    const { messages, language } = req.body || {};
    if (!Array.isArray(messages) || ![1, 3, 5].includes(messages.length) ||
        messages.some((message, index) => {
            const role = index % 2 === 0 ? "user" : "assistant";
            return message?.role !== role || typeof message.content !== "string" ||
                !message.content.trim() || message.content.length > (role === "user" ? 2000 : 1000);
        })) {
        return res.status(400).json({ error: "Invalid conversation." });
    }

    if (messages.some(({ role, content }) =>
        role === "user" && [...segmenter.segment(content)].filter((segment) => segment.isWordLike).length > 50
    )) return res.status(400).json({ error: wordLimitMessage });

    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AI_API_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !AI_API_KEY) {
        return res.status(503).json({ error: unavailable });
    }

    try {
        const database = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
            auth: { autoRefreshToken: false, persistSession: false },
            global: { fetch: (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(4000) }) }
        });
        const { data: { user }, error: authError } = await database.auth.getUser(token);
        if (authError || !user) {
            return res.status(authError?.status >= 500 ? 503 : 401).json({ error: "Could not verify sign-in." });
        }

        const system = `${instructions} For in-scope answers, reply in ${language === "my" ? "Burmese" : "British English"}.`;
        const turns = messages.map(({ role, content }) => ({ role, content: content.trim() }));
        const key = createHmac("sha256", SUPABASE_SERVICE_ROLE_KEY)
            .update(JSON.stringify([user.id, model, system, turns])).digest("hex");
        const cached = await database.from("career_counselor_cache").select("reply").eq("cache_key", key).maybeSingle();
        if (cached.error) throw cached.error;
        if (cached.data) return res.status(200).json({ reply: cached.data.reply });

        const quota = await database.rpc("reserve_career_counselor_request");
        if (quota.error) throw quota.error;
        if (!quota.data) return res.status(429).json({ error: unavailable });

        const completion = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { Authorization: `Bearer ${AI_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                model,
                messages: [{ role: "system", content: system }, ...turns],
                max_completion_tokens: 350,
                response_format: {
                    type: "json_schema",
                    json_schema: {
                        name: "career_counsellor_reply",
                        strict: true,
                        schema: {
                            type: "object",
                            properties: { inScope: { type: "boolean" }, reply: { type: "string" } },
                            required: ["inScope", "reply"],
                            additionalProperties: false
                        }
                    }
                },
                store: false
            }),
            signal: AbortSignal.timeout(9000)
        });
        if (!completion.ok) throw new Error("Model unavailable");
        const result = await completion.json();
        const message = result.choices?.[0]?.message;
        const outcome = message?.content ? JSON.parse(message.content) : null;
        if (typeof outcome?.inScope !== "boolean") throw new Error("Invalid model reply");
        const reply = outcome.inScope ? outcome.reply?.trim() : topicRestriction;
        if (!reply) throw new Error("Empty model reply");
        await database.from("career_counselor_cache").upsert({ cache_key: key, reply }, { ignoreDuplicates: true });
        return res.status(200).json({ reply });
    } catch {
        return res.status(503).json({ error: unavailable });
    }
}
