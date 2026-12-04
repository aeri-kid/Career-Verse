const careerCounselor = (() => {
    const widget = document.querySelector("#career-counselor");
    const launcher = widget.querySelector(".counselor-launch");
    const greeting = widget.querySelector(".counselor-greeting");
    const greetingDismiss = widget.querySelector(".counselor-greeting-close");
    const greetingKey = "futurisim.counsellor-introduced";
    const panel = widget.querySelector(".counselor-panel");
    const close = widget.querySelector(".counselor-close");
    const guest = widget.querySelector(".counselor-guest");
    const form = widget.querySelector(".counselor-form");
    const input = form.querySelector("input");
    const send = form.querySelector("button");
    const log = widget.querySelector(".counselor-log");
    const status = widget.querySelector(".counselor-status");
    const scrollArea = widget.querySelector(".counselor-scroll");
    const mascot = widget.querySelector(".counselor-mascot");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wordLimitMessage = "Your message exceeds the 50-word limit. Please shorten your question and try again.";
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    let account = null;
    let history = [];
    let pending = null;

    let introduced = false;

    function dismissGreeting(restoreFocus = false) {
        greeting.hidden = true;
        if (restoreFocus) launcher.focus({ preventScroll: true });
    }

    function recordIntroduction() {
        introduced = true;
        try {
            localStorage.setItem(greetingKey, "1");
        } catch {
            // This visit still gets a single introduction if storage is blocked.
        }
    }

    function setOpen(open) {
        panel.hidden = !open;
        launcher.setAttribute("aria-expanded", String(open));
        if (open) {
            if (!introduced) recordIntroduction();
            dismissGreeting();
            mascot.preload = "auto";
            if (!reducedMotion.matches) {
                mascot.currentTime = 0;
                mascot.play().catch(() => {});
            }
            close.focus({ preventScroll: true });
        } else {
            mascot.pause();
            launcher.focus({ preventScroll: true });
        }
    }

    function showStatus(message) {
        status.hidden = !message;
        status.textContent = message ? t(message) : "";
        scrollArea.scrollTop = scrollArea.scrollHeight;
    }

    function appendMessage(role, text) {
        const message = document.createElement("p");
        message.classList.toggle("counselor-user", role === "user");
        message.textContent = text;
        log.append(message);
        scrollArea.scrollTop = scrollArea.scrollHeight;
    }

    function starterTip(question) {
        const my = document.documentElement.lang === "my";
        if (/compar|salary|income|နှိုင်း|လစာ/i.test(question)) {
            return my
                ? "Compare မှာ အလုပ်အကိုင်နှစ်ခုကို ထည့်ပါ။ လစာအပြင် နေ့စဉ်လုပ်ရမယ့်အလုပ်နဲ့ လိုအပ်တဲ့ ပညာအရည်အချင်းကိုပါ နှိုင်းယှဉ်ကြည့်ပါ။"
                : "Add two careers to Compare. Alongside pay, compare their day-to-day tasks and the education each path requires.";
        }
        if (/simulat|mini.game|workday|ဂိမ်း/i.test(question)) {
            return my
                ? "Mini-game ထဲမှာ ဆေးရုံ၊ ဆော့ဖ်ဝဲအင်ဂျင်နီယာ သို့မဟုတ် ဗိသုကာ လမ်းကြောင်းကို စမ်းကြည့်ပါ။ သင်နှစ်သက်တဲ့ လုပ်ငန်းတစ်ခုကို မှတ်ထားပါ။"
                : "Try the Hospital, Software Engineering, or Architecture workday in Mini-game. Note which task you enjoyed and look for careers that involve similar work.";
        }
        return my
            ? "သင်နှစ်သက်တဲ့ ဘာသာရပ်တစ်ခုကို စဉ်းစားပါ။ Job Explorer ထဲမှာ ဆက်စပ်တဲ့ အလုပ်အကိုင်နှစ်ခုကို ရှာပြီး ပညာရေးလမ်းကြောင်းနဲ့ နေ့စဉ်တာဝန်တွေကို ကြည့်ပါ။"
            : "Start with one subject or activity you enjoy. Find two related careers in Job Explorer and look at their daily responsibilities and education pathways.";
    }

    launcher.addEventListener("click", () => setOpen(panel.hidden));
    close.addEventListener("click", () => setOpen(false));
    greetingDismiss.addEventListener("click", () => dismissGreeting(true));
    widget.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (!panel.hidden) setOpen(false);
        else if (!greeting.hidden) dismissGreeting(true);
    });
    guest.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", (event) => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setOpen(false);
        });
    });
    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) mascot.pause();
    });

    const comparisonTray = document.querySelector("#comparison-tray");
    const trayObserver = new ResizeObserver(() => {
        const height = comparisonTray.getBoundingClientRect().height;
        widget.style.setProperty("--tray-clearance", `${height ? height + 18 : 0}px`);
    });
    trayObserver.observe(comparisonTray);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const question = input.value.trim();
        if (!account || !question || pending) return;
        if ([...segmenter.segment(question)].filter((segment) => segment.isWordLike).length > 50) {
            showStatus(wordLimitMessage);
            return;
        }
        if (question.length > 2000) {
            showStatus("Please enter a shorter question.");
            return;
        }
        const request = new AbortController();
        pending = request;
        send.disabled = true;
        input.value = "";
        appendMessage("user", question);
        showStatus("Thinking…");
        const messages = [...history.slice(-4), { role: "user", content: question }];
        try {
            const { data } = await supabaseClient.auth.getSession();
            if (pending !== request) return;
            if (data.session?.user?.id !== account) {
                showStatus("Your session expired. Log in again to continue.");
                return;
            }
            const response = await fetch("/api/career-counselor", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${data.session.access_token}`
                },
                body: JSON.stringify({ messages, language: document.documentElement.lang }),
                signal: AbortSignal.any([request.signal, AbortSignal.timeout(32000)])
            });
            if (pending !== request) return;
            if (response.status === 401) {
                showStatus("Your session expired. Log in again to continue.");
                return;
            }
            if (response.status === 400) {
                const { error } = await response.json();
                if (pending !== request) return;
                if (error === wordLimitMessage) {
                    showStatus(wordLimitMessage);
                    return;
                }
            }
            if (!response.ok) throw new Error("Counsellor request failed");
            const { reply } = await response.json();
            if (pending !== request) return;
            if (typeof reply !== "string" || !reply.trim()) throw new Error("Empty reply");
            appendMessage("assistant", reply);
            history = [...messages, { role: "assistant", content: reply.slice(0, 1000) }];
            showStatus("");
        } catch {
            if (pending !== request) return;
            showStatus("Career Counsellor is temporarily unavailable. Please try again later.");
            if (/career|education|university|college|salar(?:y|ies)|workday|mini.game|အလုပ်အကိုင်|ပညာရေး|တက္ကသိုလ်|လစာ/.test(question.toLowerCase())) {
                appendMessage("assistant", starterTip(question));
            }
        } finally {
            if (pending === request) {
                pending = null;
                send.disabled = false;
            }
        }
    });

    return {
        introduce() {
            if (introduced) return;
            try {
                if (localStorage.getItem(greetingKey)) {
                    introduced = true;
                    return;
                }
            } catch {
                // A blocked storage API does not prevent the greeting.
            }
            recordIntroduction();
            greeting.hidden = false;
        },
        setAccount(id) {
            if (account === id) return;
            account = id;
            pending?.abort();
            pending = null;
            history = [];
            log.replaceChildren();
            input.value = "";
            send.disabled = false;
            showStatus("");
            guest.hidden = Boolean(id);
            form.hidden = log.hidden = !id;
        }
    };
})();
