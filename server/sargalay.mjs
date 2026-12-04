const sargalayBaseUrl = "https://api.sargalay.com/v1";

// Both exact IDs have zero prompt and completion prices in Sargalay's catalogue.
const freeModels = {
    chat: "google/gemma-4-26b-a4b-it:free",
    comparison: "google/gemma-4-31b-it:free"
};

export function getSargalayConfig(feature) {
    const apiKey = process.env.SARGALAY_API_KEY?.trim();
    const baseUrl = process.env.AI_BASE_URL?.trim().replace(/\/+$/, "");
    const model = (feature === "comparison"
        ? process.env.AI_COMPARISON_MODEL : process.env.AI_CHAT_MODEL)?.trim();
    if (!apiKey || !baseUrl || !model) return { code: "sargalay_missing_configuration" };
    if (baseUrl !== sargalayBaseUrl) return { code: "sargalay_invalid_base_url" };
    if (model !== freeModels[feature]) return { code: "sargalay_model_not_allowed" };
    return { apiKey, baseUrl, model };
}

export async function completeWithSargalay({ apiKey, baseUrl, model }, messages, maxTokens) {
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        redirect: "error",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages, max_tokens: maxTokens, stream: false }),
        signal: AbortSignal.timeout(12000)
    });

    const result = await response.json().catch((error) => {
        if (error instanceof SyntaxError) return null;
        throw error;
    });
    const choice = result?.choices?.[0];
    const providerError = result?.error ?? choice?.error;
    if (!response.ok || providerError) {
        const status = response.ok && Number.isInteger(providerError?.code)
            ? providerError.code : response.status;
        const code = {
            400: "sargalay_invalid_request",
            401: "sargalay_invalid_key",
            402: "sargalay_account_limit",
            403: "sargalay_access_denied",
            404: "sargalay_model_unavailable",
            429: "sargalay_rate_limit",
            503: "sargalay_model_unavailable"
        }[status] || "sargalay_upstream_error";
        return { code, status, httpStatus: response.status };
    }

    const content = choice?.message?.content;
    if (typeof content !== "string" || !content.trim() ||
        ["error", "content_filter", "length"].includes(choice?.finish_reason)) {
        return { code: "sargalay_invalid_reply", status: 502, httpStatus: response.status };
    }
    return { content, httpStatus: response.status };
}
