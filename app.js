const communityPages = new Map([
    ["about", document.querySelector("#about-public")],
    ["team", document.querySelector("#team-public")]
]);

const supabaseConfig = window.futurisimSupabase;
const supabaseClient = window.supabase && supabaseConfig
    ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.key)
    : null;
const authShell = document.querySelector(".entry-auth");
const publicHome = document.querySelector("#public-home");
const entryHeader = document.querySelector("#entry-header");
const workspace = document.querySelector("#workspace");
const signupForm = document.querySelector("#signup-form");
const loginForm = document.querySelector("#login-form");
const toast = document.querySelector("#toast");
const signupView = document.querySelector("#signup-view");
const loginView = document.querySelector("#login-view");
const loadingScreen = document.querySelector("#loading-screen");

const fallbackCareers = [
    {
        id: "product-designer",
        slug: "product-designer",
        name: "Product Designer",
        categoryId: "3",
        category: "Design, Media & Creative",
        description: "Shape easy-to-use digital products through research, creativity, and collaboration.",
        skills: "Creativity · Empathy · Problem-solving",
        path: "Design foundations → UX portfolio → Product team",
        salary: null
    },
    {
        id: "software-engineer",
        slug: "software-engineer",
        name: "Software Engineer",
        categoryId: "1",
        category: "Technology & Data",
        description: "Build and improve the software and systems people use every day.",
        skills: "Logic · Curiosity · Teamwork",
        path: "Computer science → Projects → Engineering team",
        salary: null
    },
    {
        id: "ux-researcher",
        slug: "ux-researcher",
        name: "UX Researcher",
        categoryId: "3",
        category: "Design, Media & Creative",
        description: "Learn what people need and turn their experiences into better products.",
        skills: "Listening · Analysis · Communication",
        path: "Psychology or design → Research practice → UX team",
        salary: null
    },
    {
        id: "environmental-scientist",
        slug: "environmental-scientist",
        name: "Environmental Scientist",
        categoryId: "4",
        category: "Healthcare & Life Sciences",
        description: "Study the natural world and help communities make sustainable decisions.",
        skills: "Observation · Research · Problem-solving",
        path: "Science courses → Field experience → Research or policy",
        salary: null
    }
];

const mbtiGroups = {
    INTJ: "analysts", INTP: "analysts", ENTJ: "analysts", ENTP: "analysts",
    INFJ: "diplomats", INFP: "diplomats", ENFJ: "diplomats", ENFP: "diplomats",
    ISTJ: "sentinels", ISFJ: "sentinels", ESTJ: "sentinels", ESFJ: "sentinels",
    ISTP: "explorers", ISFP: "explorers", ESTP: "explorers", ESFP: "explorers"
};
let careers = fallbackCareers;
let careerDataUserId = null;
let careerDataLoadPromise = null;
let activeUser = null;
let matchRequestId = 0;
let matchState = { status: "no-mbti", matches: [] };
let initialSessionResolved = !supabaseClient;
let currentLanguage = "en";

const burmeseTranslations = {
    "Hi! I’m your Career Counsellor. Ask me about careers or what to study.": "မင်္ဂလာပါ။ ကျွန်ုပ်က သင့်အလုပ်အကိုင် လမ်းညွှန်ပါ။ အလုပ်အကိုင် ဒါမှမဟုတ် ဘာဆက်လေ့လာသင့်လဲဆိုတာ မေးနိုင်ပါတယ်။",
    "Dismiss introduction": "မိတ်ဆက်စာ ပိတ်ရန်",
    "Game Manual": "ဂိမ်းလမ်းညွှန်",
    "Play Mini-Game": "ဂိမ်းတို ကစားရန်",
    "FuturiSIM Player Handbook": "FuturiSIM ကစားသူ လက်စွဲ",
    "Welcome": "ကြိုဆိုပါတယ်",
    "The Problem": "ကြုံတွေ့ရသည့် အခက်အခဲ",
    "Our Solution": "ကျွန်ုပ်တို့၏ ဖြေရှင်းနည်း",
    "Our Purpose": "ကျွန်ုပ်တို့၏ ရည်ရွယ်ချက်",
    "Our Story": "ကျွန်ုပ်တို့၏ ဇာတ်လမ်း",
    "Your Next Quest": "သင့်နောက်ထပ် စွန့်စားခန်း",
    "About Us chapters": "ကျွန်ုပ်တို့အကြောင်း အခန်းများ",
    "Reading progress": "ဖတ်ရှုမှု တိုးတက်ချက်",
    "Begin your journey": "သင့်ခရီးကို စတင်ပါ",
    "Don’t just imagine it. Play it.": "စိတ်ကူးနဲ့ပဲ မရပ်ပါနဲ့။ ကိုယ်တိုင် ကစားကြည့်ပါ။",
    "Building a better way to discover the future.": "အနာဂတ်ကို ရှာဖွေဖို့ ပိုကောင်းတဲ့ နည်းလမ်းတစ်ခု ဖန်တီးနေပါတယ်။",
    "The future isn’t written yet.": "အနာဂတ်ကို မရေးရသေးပါ။",
    "It’s yours to create.": "သင်ကိုယ်တိုင် ဖန်တီးနိုင်ပါတယ်။",
    "School gives students a foundation. Seeing how those skills are used at work takes practical experience.": "ကျောင်းမှာ အခြေခံပညာရပါတယ်။ ဒီကျွမ်းကျင်မှုတွေကို လုပ်ငန်းခွင်မှာ ဘယ်လိုအသုံးချတယ်ဆိုတာ သိနိုင်ဖို့ လက်တွေ့အတွေ့အကြုံ လိုပါတယ်။",
    "Not sure where to start? Ask me about a career or education pathway.": "ဘယ်ကစရမလဲ မသိသေးဘူးလား။ အလုပ်အကိုင် ဒါမှမဟုတ် ပညာရေးလမ်းကြောင်းအကြောင်း မေးကြည့်ပါ။",
    "Interactive Challenges": "အပြန်အလှန် ပါဝင်ဖြေရှင်းရသည့် စိန်ခေါ်မှုများ",
    "Personalized Experience": "သင့်အတွက် သီးသန့် အတွေ့အကြုံ",
    "Try the decisions and tasks built into each simulated workday.": "ပုံစံတူ လုပ်ငန်းခွင်တစ်ရက်တာအတွင်း ဆုံးဖြတ်ချက်တွေချပြီး တာဝန်တွေကို စမ်းလုပ်ကြည့်ပါ။",
    "Use your profile to discover MBTI career suggestions.": "သင့်ပရိုဖိုင်ကနေ MBTI အလိုက် အလုပ်အကိုင် အကြံပြုချက်တွေကို ရှာဖွေပါ။",
    "Built by students, for students.": "ကျောင်းသားများအတွက် ကျောင်းသားများ ဖန်တီးထားသည်။",
    "About Us": "ကျွန်ုပ်တို့အကြောင်း",
    "Your future is playable.": "သင့်အနာဂတ်ကို ဂိမ်းထဲမှာ စမ်းသပ်ကြည့်ပါ။",
    "FuturiSIM helps students explore career paths by stepping into simulated workdays and trying the tasks that professionals do.": "FuturiSIM က ကျောင်းသားတွေကို လုပ်ငန်းခွင်တစ်ရက်တာကို ပုံစံတူ ဖန်တီးထားတဲ့ ဂိမ်းထဲမှာ ဝင်ရောက်ပြီး ကျွမ်းကျင်သူတွေရဲ့ လုပ်ငန်းတာဝန်တွေကို စမ်းလုပ်ရင်း အလုပ်အကိုင်လမ်းကြောင်းတွေကို လေ့လာနိုင်အောင် ကူညီပေးပါတယ်။",
    "Explore Careers": "အလုပ်အကိုင်များကို လေ့လာရန်",
    "Start Simulation": "လုပ်ငန်းခွင်ဂိမ်း စတင်ရန်",
    "How can you choose a future you’ve never experienced?": "ကိုယ်တိုင် မကြုံဖူးသေးတဲ့ အနာဂတ်ကို ဘယ်လိုရွေးချယ်မလဲ။",
    "Students often have to make career choices before they’ve had the chance to see what a typical workday involves.": "ကျောင်းသားတွေဟာ လုပ်ငန်းခွင်မှာ တစ်ရက်တာ ဘာတွေလုပ်ရလဲဆိုတာ မမြင်ဖူးသေးခင် အလုပ်အကိုင်လမ်းကြောင်း ရွေးချယ်ရလေ့ရှိပါတယ်။",
    "Browse careers, education pathways, and salary ranges.": "အလုပ်အကိုင်တွေ၊ ပညာရေးလမ်းကြောင်းတွေနဲ့ လစာအတိုင်းအတာတွေကို လေ့လာပါ။",
    "Step into a simulated workday and try a professional task.": "ပုံစံတူလုပ်ငန်းခွင်မှာ တစ်ရက်တာ ဝင်ရောက်ပြီး လုပ်ငန်းတာဝန်တစ်ခုကို စမ်းလုပ်ကြည့်ပါ။",
    "Weigh career options side by side.": "စိတ်ဝင်စားတဲ့ အလုပ်အကိုင်တွေကို ဘေးချင်းယှဉ်ပြီး နှိုင်းယှဉ်ပါ။",
    "Our mission": "ကျွန်ုပ်တို့၏ ရည်ရွယ်ချက်",
    "Make career exploration accessible and engaging through game-based learning.": "ဂိမ်းအခြေပြု သင်ယူမှုနဲ့ အလုပ်အကိုင်လေ့လာခြင်းကို ပိုမိုလွယ်ကူပြီး စိတ်ဝင်စားဖွယ်ဖြစ်အောင် ဖန်တီးပေးဖို့ ဖြစ်ပါတယ်။",
    "Our vision": "ကျွန်ုပ်တို့၏ မျှော်မှန်းချက်",
    "Give every student the chance to explore their options and choose a career path with confidence.": "ကျောင်းသားတိုင်း ကိုယ့်ရွေးချယ်စရာတွေကို လေ့လာပြီး ယုံကြည်မှုရှိရှိနဲ့ အလုပ်အကိုင်လမ်းကြောင်း ရွေးချယ်နိုင်ဖို့ ဖြစ်ပါတယ်။",
    "Account settings": "အကောင့် ဆက်တင်များ",
    "Forgot password?": "စကားဝှက် မေ့နေပါသလား။",
    "Current password": "လက်ရှိ စကားဝှက်",
    "New password": "စကားဝှက် အသစ်",
    "Confirm new password": "စကားဝှက်အသစ် အတည်ပြုရန်",
    "Reset your password": "စကားဝှက် ပြန်သတ်မှတ်ရန်",
    "Change password": "စကားဝှက် ပြောင်းရန်",
    "Choose a new password": "စကားဝှက် အသစ်တစ်ခု ရွေးပါ",
    "Send reset link": "စကားဝှက် ပြန်သတ်မှတ်ရန် လင့်ခ် ပို့ပါ",
    "Save password": "စကားဝှက် သိမ်းရန်",
    "Use at least 8 characters, including a capital letter and a number.": "စာလုံးအကြီးတစ်လုံးနှင့် ဂဏန်းတစ်လုံးအပါအဝင် အနည်းဆုံး စာလုံး ၈ လုံး အသုံးပြုပါ။",
    "The new passwords do not match.": "စကားဝှက်အသစ်များ မကိုက်ညီပါ။",
    "The current password is incorrect.": "လက်ရှိ စကားဝှက် မှားနေပါသည်။",
    "Choose a different password.": "အခြား စကားဝှက်တစ်ခု ရွေးပါ။",
    "Your password was updated.": "သင့် စကားဝှက်ကို ပြောင်းလဲပြီးပါပြီ။",
    "If an account exists for that email, a password reset link is on its way.": "ထိုအီးမေးလ်ဖြင့် အကောင့်ရှိပါက စကားဝှက် ပြန်သတ်မှတ်ရန် လင့်ခ်တစ်ခု ရရှိပါမည်။",
    "Could not send a reset link. Please try again.": "လင့်ခ် ပေးပို့၍ မရပါ။ ထပ်မံကြိုးစားပါ။",
    "Unable to save your password. Please try again.": "စကားဝှက် သိမ်း၍ မရပါ။ ထပ်မံကြိုးစားပါ။",
    "This reset link is invalid or expired. Request a new link.": "လင့်ခ် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ လင့်ခ်အသစ် တောင်းပါ။",
    "Signup did not start a session. Check the email signup settings.": "အကောင့်ဖွင့်ပြီး ဝင်ရောက်၍မရပါ။ အီးမေးလ် အကောင့်ဖွင့်ခြင်း ဆက်တင်များကို စစ်ဆေးပါ။",
    "Unable to close the recovery session. Please try again.": "စကားဝှက် ပြန်သတ်မှတ်ခြင်းကို ပိတ်၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    "Creators": "ဖန်တီးသူများ",
    "Meet the Creators": "ဖန်တီးသူများနှင့် မိတ်ဆက်ခြင်း",
    "Meet the Team": "အဖွဲ့ဝင်များနှင့် မိတ်ဆက်ခြင်း",
    "Loading team profiles…": "အဖွဲ့ဝင် ကိုယ်ရေးအချက်အလက်များကို ရယူနေပါသည်…",
    "Team profiles could not be loaded.": "အဖွဲ့ဝင် ကိုယ်ရေးအချက်အလက်များကို ရယူ၍မရပါ။",
    "Special abilities": "အထူးကျွမ်းကျင်မှုများ",
    "Quest contributions": "ပရောဂျက်အတွက် ပါဝင်ဆောင်ရွက်မှု",
    "Career interests": "စိတ်ဝင်စားသော အလုပ်အကိုင်များ",
    "Connect": "ဆက်သွယ်ရန်",
    "Six student creators are building FuturiSIM for the EdTech Student Hackathon.": "EdTech ကျောင်းသား Hackathon အတွက် ကျောင်းသား ဖန်တီးသူ ခြောက်ဦးက FuturiSIM ကို တည်ဆောက်နေပါသည်။",
    "Postgraduate study": "ဘွဲ့လွန်ပညာရေး",
    "Degree or skills-based route": "ဘွဲ့ သို့မဟုတ် ကျွမ်းကျင်မှုအခြေပြု လမ်းကြောင်း",
    "Degree is typical": "အများအားဖြင့် ဘွဲ့ဖြင့် စတင်နိုင်သည်",
    "Vocational or skills-based route": "အသက်မွေးဝမ်းကျောင်း သို့မဟုတ် ကျွမ်းကျင်မှုအခြေပြု လမ်းကြောင်း",
    "Regulated profession": "စည်းမျဉ်း သတ်မှတ်ထားသော အလုပ်အကိုင်",
    "Qualifications and licensing to check": "စစ်ဆေးရမည့် အရည်အချင်းနှင့် လိုင်စင်များ",
    "Optional certifications and training": "ရွေးချယ်နိုင်သော လက်မှတ်များနှင့် သင်တန်းများ",
    "View Career Roadmap": "အလုပ်အကိုင် လမ်းကြောင်းကို ကြည့်ရန်",
    "View Roadmap": "လမ်းကြောင်းကို ကြည့်ရန်",
    "Career Roadmap": "အလုပ်အကိုင် လမ်းကြောင်း",
    "School Education": "ကျောင်းပညာရေး",
    "Further Education": "ဆက်လက်သင်ယူရန်",
    "Skills & Qualifications": "ကျွမ်းကျင်မှုနှင့် အရည်အချင်းများ",
    "Work Experience": "အလုပ်အတွေ့အကြုံ",
    "School subjects": "ကျောင်းဘာသာရပ်များ",
    "Priority subjects": "ဦးစားပေး ဘာသာရပ်များ",
    "Route type": "လမ်းကြောင်း အမျိုးအစား",
    "Education route": "ပညာရေး လမ်းကြောင်း",
    "Optional certifications": "ရွေးချယ်နိုင်သော အသိအမှတ်ပြု လက်မှတ်များ",
    "Required professional qualifications": "လိုအပ်သော အသက်မွေးဝမ်းကျောင်း အရည်အချင်းများ",
    "Professional licensing": "အသက်မွေးဝမ်းကျောင်း လိုင်စင်",
    "Work experience": "အလုပ်အတွေ့အကြုံ",
    "Career progression": "အလုပ်အကိုင် တိုးတက်မှုလမ်းကြောင်း",
    "Loading career roadmap…": "အလုပ်အကိုင် လမ်းကြောင်းကို ရယူနေသည်…",
    "An education pathway is unavailable for this career.": "ဤအလုပ်အကိုင်အတွက် ပညာရေး လမ်းကြောင်း မရရှိသေးပါ။",
    "The career roadmap could not be loaded.": "အလုပ်အကိုင် လမ်းကြောင်းကို ရယူ၍မရပါ။",
    "No details listed for this stage.": "ဤအဆင့်အတွက် အသေးစိတ် မဖော်ပြထားပါ။",
    "Use this suggested route to explore your options. Check admission, licensing, and hiring requirements with the relevant institution or employer.": "ဤအကြံပြု လမ်းကြောင်းဖြင့် သင့်ရွေးချယ်စရာများကို လေ့လာပါ။ ဝင်ခွင့်၊ လိုင်စင်နှင့် အလုပ်ခန့်အပ်မှု သတ်မှတ်ချက်များကို သက်ဆိုင်ရာ အဖွဲ့အစည်း သို့မဟုတ် အလုပ်ရှင်ထံ စစ်ဆေးပါ။",
    "Your Career Matches": "သင့်အတွက် အကြံပြု အလုပ်အကိုင်များ",
    "Take the personality test, then save your MBTI result in Edit profile.": "ကိုယ်ရည်ကိုယ်သွေး စမ်းသပ်ချက်ကို ဖြေပြီး ပရိုဖိုင်ပြင်ရန်တွင် သင့် MBTI ရလဒ်ကို သိမ်းပါ။",
    "Career suggestions are unavailable for this MBTI type.": "ဤ MBTI အမျိုးအစားအတွက် အကြံပြု အလုပ်အကိုင်များ မရရှိသေးပါ။",
    "Career suggestions could not be loaded.": "အကြံပြု အလုပ်အကိုင်များကို ရယူ၍မရပါ။",
    "Explore these %mbti% career suggestions as starting points for your own interests.": "သင့်စိတ်ဝင်စားမှုများကို ရှာဖွေရန် ဤ %mbti% အလုပ်အကိုင် အကြံပြုချက်များမှ စတင်လေ့လာပါ။",
    "Explore Career": "အလုပ်အကိုင်ကို လေ့လာရန်",
    "Explore career: %career%": "%career% အလုပ်အကိုင်ကို လေ့လာရန်",
    "Explore All Careers": "အလုပ်အကိုင်အားလုံးကို လေ့လာရန်",
    "Top 10 In-Demand Jobs in Myanmar — 2026": "မြန်မာနိုင်ငံတွင် ဝယ်လိုအားအများဆုံး အလုပ်အကိုင် ၁၀ မျိုး — ၂၀၂၆",
    "Rank": "အဆင့်",
    "Job field": "လုပ်ငန်းကဏ္ဍ",
    "Research references": "သုတေသန ကိုးကားချက်များ",
    "Career categories": "အလုပ်အကိုင် ကဏ္ဍများ",
    "Back to Categories": "ကဏ္ဍများသို့ ပြန်သွားရန်",
    "Category rank": "ကဏ္ဍအဆင့်",
    "Projected growth": "ခန့်မှန်း တိုးတက်မှု",
    "Alphabetical order": "အက္ခရာစဉ်",
    "Projected employment growth": "ခန့်မှန်း အလုပ်အကိုင် တိုးတက်မှု",
    "Flip Back": "ရှေ့ဘက်သို့ လှန်ရန်",
    "Category MBTI suggestions": "ကဏ္ဍအလိုက် MBTI အကြံပြုချက်များ",
    "Suggested MBTI matches": "ကိုက်ညီနိုင်သော MBTI အမျိုးအစားများ",
    "Play Simulation": "အလုပ်အကိုင် ဂိမ်းကစားရန်",
    "Show Top 5": "ထိပ်ဆုံး ၅ ခု ပြရန်",
    "View All Rankings": "အဆင့်အားလုံး ကြည့်ရန်",
    "Loading career categories…": "အလုပ်အကိုင် ကဏ္ဍများ ရယူနေသည်…",
    "Career categories could not be loaded.": "အလုပ်အကိုင် ကဏ္ဍများ ရယူ၍မရပါ။",
    "No career categories are available.": "အလုပ်အကိုင် ကဏ္ဍများ မရှိသေးပါ။",
    "Loading Myanmar rankings…": "မြန်မာနိုင်ငံ အဆင့်စာရင်းကို ရယူနေသည်…",
    "Myanmar rankings could not be loaded.": "မြန်မာနိုင်ငံ အဆင့်စာရင်းကို ရယူ၍မရပါ။",
    "No Myanmar rankings are available.": "မြန်မာနိုင်ငံ အဆင့်စာရင်း မရှိသေးပါ။",
    "Research references could not be loaded.": "သုတေသန ကိုးကားချက်များကို ရယူ၍မရပါ။",
    "MBTI suggestions could not be loaded.": "MBTI အကြံပြုချက်များကို ရယူ၍မရပါ။",
    "AI Analysis": "AI သုံးသပ်ချက်",
    "Analyse careers": "အလုပ်အကိုင်များကို သုံးသပ်ရန်",
    "Select at least two careers for an analysis.": "သုံးသပ်ရန် အလုပ်အကိုင် အနည်းဆုံး နှစ်ခု ရွေးပါ။",
    "Compare education, pay in Myanmar, work demands, and job demand.": "ပညာရေး၊ မြန်မာနိုင်ငံရှိ လစာ၊ လုပ်ငန်းတာဝန်နှင့် အလုပ်အကိုင် လိုအပ်ချက်များကို နှိုင်းယှဉ်ပါ။",
    "Analysing careers…": "အလုပ်အကိုင်များကို သုံးသပ်နေပါတယ်…",
    "Live AI is unavailable. Here’s a comparison based on the career cards.": "တိုက်ရိုက် AI ကို လောလောဆယ် သုံး၍မရပါ။ အလုပ်အကိုင်ကတ်များကို အခြေခံပြီး နှိုင်းယှဉ်ထားပါတယ်။",
    "Myanmar salary": "မြန်မာနိုင်ငံရှိ လစာ",
    "Work demands": "လုပ်ငန်းတာဝန်အတွက် အားထုတ်မှု",
    "Popularity and demand": "လူကြိုက်များမှုနှင့် အလုပ်အကိုင် လိုအပ်ချက်",
    "The listed USD salaries are for the U.S. Check current Myanmar company job listings for local MMK pay.": "ဖော်ပြထားသော USD လစာများသည် အမေရိကန်နိုင်ငံအတွက် ဖြစ်ပါတယ်။ ဒေသတွင်း ကျပ်ငွေလစာကို သိရန် မြန်မာကုမ္ပဏီများ၏ လက်ရှိ အလုပ်ခေါ်စာများကို ကြည့်ပါ။",
    "Compare similar Myanmar vacancies over the same period to gauge hiring demand. Job listings alone don’t measure career popularity.": "အလုပ်ခေါ်ယူမှု လိုအပ်ချက်ကို သိရန် အချိန်ကာလတူ မြန်မာနိုင်ငံရှိ အလားတူ အလုပ်ခေါ်စာများကို နှိုင်းယှဉ်ပါ။ အလုပ်ခေါ်စာများဖြင့် အလုပ်အကိုင် လူကြိုက်များမှုကို မတိုင်းတာနိုင်ပါ။",
    "Career Counsellor": "အလုပ်အကိုင် လမ်းညွှန်",
    "ASK CAREER COUNSELLOR": "အလုပ်အကိုင် လမ်းညွှန်ကို မေးပါ",
    "Your AI Career & Education Advisor": "အလုပ်အကိုင်နှင့် ပညာရေးဆိုင်ရာ AI အကြံပေး",
    "Close chat": "စကားပြောခန်း ပိတ်ရန်",
    "Welcome to Career Counsellor! Whether you're exploring career options, choosing a university major or planning your education, I'm here to help you make informed decisions about your future.": "အလုပ်အကိုင် လမ်းညွှန်မှ ကြိုဆိုပါတယ်။ အလုပ်အကိုင် ရွေးချယ်စရာတွေကို လေ့လာဖို့၊ တက္ကသိုလ် အထူးပြုဘာသာရပ် ရွေးချယ်ဖို့နဲ့ ပညာရေး အစီအစဉ် ဆွဲဖို့ ကူညီပေးပါမယ်။",
    "Log in or sign up to chat with us.": "စကားပြောရန် အကောင့်ဝင်ပါ သို့မဟုတ် အကောင့်ဖွင့်ပါ။",
    "Chat messages": "စကားပြောစာများ",
    "Ask about a career": "အလုပ်အကိုင်အကြောင်း မေးပါ",
    "Ask about your future career...": "သင့်အနာဂတ် အလုပ်အကိုင်အကြောင်း မေးပါ...",
    "Your message exceeds the 50-word limit. Please shorten your question and try again.": "သင့်စာမှာ စကားလုံး ၅၀ ထက် ကျော်နေပါတယ်။ မေးခွန်းကို တိုအောင် ပြင်ပြီး ထပ်မေးပါ။",
    "Please enter a shorter question.": "ပိုတိုတဲ့ မေးခွန်းကို ရိုက်ထည့်ပါ။",
    "Send": "ပို့ရန်",
    "Keep personal information out of your messages.": "ကိုယ်ရေးအချက်အလက်များကို စာထဲတွင် မထည့်ပါနှင့်။",
    "Thinking…": "စဉ်းစားနေပါတယ်…",
    "Career Counsellor is temporarily unavailable. Please try again later.": "အလုပ်အကိုင် လမ်းညွှန်ကို ယာယီ အသုံးပြုလို့မရပါ။ နောက်မှ ထပ်စမ်းကြည့်ပါ။",
    "Your session expired. Log in again to continue.": "အကောင့်ဝင်ထားချိန် ကုန်သွားပါပြီ။ ဆက်လက်အသုံးပြုရန် ပြန်ဝင်ပါ။",
    "Chin State": "ချင်းပြည်နယ်",
    "Kachin State": "ကချင်ပြည်နယ်",
    "Kayah State": "ကယားပြည်နယ်",
    "Kayin State": "ကရင်ပြည်နယ်",
    "Mon State": "မွန်ပြည်နယ်",
    "Rakhine State": "ရခိုင်ပြည်နယ်",
    "Shan State": "ရှမ်းပြည်နယ်",
    "Ayeyarwady Region": "ဧရာဝတီတိုင်းဒေသကြီး",
    "Bago Region": "ပဲခူးတိုင်းဒေသကြီး",
    "Magway Region": "မကွေးတိုင်းဒေသကြီး",
    "Mandalay Region": "မန္တလေးတိုင်းဒေသကြီး",
    "Sagaing Region": "စစ်ကိုင်းတိုင်းဒေသကြီး",
    "Tanintharyi Region": "တနင်္သာရီတိုင်းဒေသကြီး",
    "Yangon Region": "ရန်ကုန်တိုင်းဒေသကြီး",
    "Nay Pyi Taw Union Territory": "နေပြည်တော် ပြည်ထောင်စုနယ်မြေ",
    "I live outside Myanmar": "မြန်မာနိုင်ငံပြင်ပတွင် နေထိုင်ပါသည်",
    "States": "ပြည်နယ်များ",
    "Regions": "တိုင်းဒေသကြီးများ",
    "Myanmar state or region": "မြန်မာနိုင်ငံရှိ ပြည်နယ် သို့မဟုတ် တိုင်းဒေသကြီး",
    "If you live in Myanmar, which state or region do you live in?": "မြန်မာနိုင်ငံတွင် နေထိုင်ပါက ဘယ်ပြည်နယ် သို့မဟုတ် တိုင်းဒေသကြီးမှာ နေထိုင်ပါသလဲ။",
    "Select your state or region": "သင့်ပြည်နယ် သို့မဟုတ် တိုင်းဒေသကြီးကို ရွေးပါ",
    "What type of school do you attend?": "သင် ဘယ်လိုကျောင်းအမျိုးအစားမှာ တက်နေပါသလဲ။",
    "School type": "ကျောင်းအမျိုးအစား",
    "Select school type": "ကျောင်းအမျိုးအစား ရွေးပါ",
    "Government School": "အစိုးရကျောင်း",
    "International School": "နိုင်ငံတကာကျောင်း",
    "Private School": "ကိုယ်ပိုင်ကျောင်း",
    "Which university do you attend?": "သင် ဘယ်တက္ကသိုလ်မှာ တက်နေပါသလဲ။",
    "University": "တက္ကသိုလ်",
    "Enter your university.": "သင့်တက္ကသိုလ်ကို ထည့်ပါ။",
    "Choose your avatar": "သင့်ကိုယ်စားပြုပုံကို ရွေးပါ",
    "Change avatar": "ကိုယ်စားပြုပုံ ပြောင်းရန်",
    "Save avatar": "ကိုယ်စားပြုပုံ သိမ်းရန်",
    "Avatar updated.": "ကိုယ်စားပြုပုံ ပြောင်းပြီးပါပြီ။",
    "Choose an avatar to continue.": "ဆက်သွားရန် ကိုယ်စားပြုပုံတစ်ခု ရွေးပါ။",
    "Office": "ရုံးဝန်ထမ်း",
    "Lawyer": "ရှေ့နေ",
    "Hoodie": "ခေါင်းစွပ်အင်္ကျီ",
    "Engineer": "အင်ဂျင်နီယာ",
    "Doctor": "ဆရာဝန်",
    "Chemist": "ဓာတုဗေဒပညာရှင်",
    "Choose your avatar · final step": "ကိုယ်စားပြုပုံ ရွေးပါ · နောက်ဆုံးအဆင့်",
    "NIGHT CITY": "ညမြို့တော်",
    "DAY CITY": "နေ့ခင်းမြို့တော်",
    "Published in": "ထုတ်ဝေသည့်နှစ်",
    "To report a website error,": "ဝက်ဘ်ဆိုက် အမှားတစ်ခုကို တိုင်ကြားရန်",
    "email us": "ကျွန်ုပ်တို့ထံ အီးမေးလ်ပို့ပါ",
    "FuturiSIM user manual": "FuturiSIM အသုံးပြုနည်း",
    "Create an account with Google or with an email and password. After signing in for the first time, complete the profile questions.": "Google သို့မဟုတ် အီးမေးလ်နှင့် စကားဝှက်ဖြင့် အကောင့်ဖွင့်ပါ။ ပထမဆုံး ဝင်ရောက်ပြီးနောက် ပရိုဖိုင် မေးခွန်းများကို ဖြေပါ။",
    "Home and profile": "ပင်မစာမျက်နှာနှင့် ပရိုဖိုင်",
    "Home shows career matches based on your MBTI. Select your avatar to view your profile. Choose Edit profile to change your answers, then select Save profile. Use the pencil beside your profile picture to choose a different avatar.": "ပင်မစာမျက်နှာတွင် သင့် MBTI နှင့် ကိုက်ညီသော အလုပ်အကိုင်များကို ပြသပါသည်။ ပရိုဖိုင်ကြည့်ရန် ကိုယ်စားပြုပုံကို နှိပ်ပါ။ အဖြေများ ပြင်ရန် ပရိုဖိုင်ပြင်ရန်ကို ရွေးပြီး ပရိုဖိုင်သိမ်းဆည်းရန်ကို နှိပ်ပါ။ ကိုယ်စားပြုပုံ ပြောင်းရန် ပရိုဖိုင်ပုံဘေးရှိ ခဲတံခလုတ်ကို နှိပ်ပါ။",
    "Add up to three careers from the Compare tab. Compare their details and listed U.S. income ranges side by side. Use the × beside a career in the tray to remove it.": "နှိုင်းယှဉ်ရန် စာမျက်နှာမှ အလုပ်အကိုင် သုံးခုအထိ ထည့်ပါ။ အသေးစိတ်အချက်အလက်များနှင့် အမေရိကန်ဝင်ငွေများကို ယှဉ်တွဲကြည့်ပါ။ ဖယ်ရှားရန် စာရင်းထဲရှိ အလုပ်အကိုင်ဘေးမှ × ကို နှိပ်ပါ။",
    "Open Mini-game and choose Hospital, Software Engineering, or Architecture. Use the in-game ENGLISH / မြန်မာ switch to change the language of the tutorials, documents, and tasks. On a phone, drag the circular joystick to move and tap Interact near a desk or task marker.": "ဂိမ်းတိုကို ဖွင့်ပြီး ဆေးရုံ၊ ဆော့ဖ်ဝဲအင်ဂျင်နီယာ သို့မဟုတ် ဗိသုကာကို ရွေးပါ။ ကစားနည်း၊ စာရွက်စာတမ်းများနှင့် တာဝန်များ၏ ဘာသာစကားကို ဂိမ်းထဲရှိ ENGLISH / မြန်မာ ခလုတ်ဖြင့် ပြောင်းနိုင်ပါသည်။ ဖုန်းတွင် စက်ဝိုင်းပုံ လှုပ်ရှားခလုတ်ကို ဆွဲ၍ ရွေ့လျားပါ။ စားပွဲ သို့မဟုတ် တာဝန်အမှတ်အသား နားရောက်လျှင် «လုပ်ဆောင်မည်» ကို နှိပ်ပါ။",
    "The mini-game couldn't load. Please try again.": "ဂိမ်းတိုကို ဖွင့်၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    "Enter fullscreen": "မျက်နှာပြင်အပြည့် ဖွင့်ရန်",
    "Exit fullscreen": "မျက်နှာပြင်အပြည့်မှ ထွက်ရန်",
    "Retry": "ထပ်ကြိုးစားပါ",
    "Completed mini-game experiences": "ပြီးဆုံးထားသော ဂိမ်းတို အတွေ့အကြုံများ",
    "Challenges completed: %count%": "ပြီးဆုံးထားသော စိန်ခေါ်မှုများ: %count%",
    "Game progress could not be saved in this browser.": "ဤဘရောက်ဇာတွင် ဂိမ်းတိုးတက်မှုကို သိမ်း၍မရပါ။",
    "Language and theme": "ဘာသာစကားနှင့် အရောင်စနစ်",
    "Use the ENGLISH / မြန်မာ switch in the top bar to change the interface language. Select the sun or moon icon to switch between light and dark mode.": "အင်တာဖေ့စ်ဘာသာစကား ပြောင်းရန် ထိပ်ဘားရှိ ENGLISH / မြန်မာ ခလုတ်ကို အသုံးပြုပါ။ အလင်းနှင့် အမှောင်မုဒ် ပြောင်းရန် နေ သို့မဟုတ် လ ပုံကို နှိပ်ပါ။",
    "Discover your": "သင့်ရဲ့",
    "career universe.": "အလုပ်အကိုင်ကမ္ဘာကို ရှာဖွေပါ။",
    "Explore six career worlds, uncover what professionals do, and discover paths worth trying.": "အလုပ်အကိုင်ကဏ္ဍ ခြောက်ခုကို လေ့လာပြီး ပညာရှင်တွေရဲ့ အလုပ်တာဝန်တွေနဲ့ စမ်းသပ်သင့်တဲ့ လမ်းကြောင်းတွေကို ရှာဖွေပါ။",
    "PROFILE LOG": "ပရိုဖိုင်မှတ်တမ်း",
    "Explorer": "စူးစမ်းလေ့လာသူ",
    "Your journey starts here": "သင့်ခရီးကို ဒီကနေ စတင်ပါ",
    "Create a profile to find MBTI career matches, build a shortlist, and try a day on the job.": "MBTI နဲ့ ကိုက်ညီတဲ့ အလုပ်တွေကို ရှာဖွေဖို့၊ စိတ်ဝင်စားတဲ့ အလုပ်တွေကို စာရင်းပြုစုဖို့နဲ့ အလုပ်တစ်ရက် စမ်းလုပ်ကြည့်ဖို့ ပရိုဖိုင်ဖန်တီးပါ။",
    "Six worlds to discover": "လေ့လာစရာ ကဏ္ဍ ခြောက်ခု",
    "Technology & Data": "နည်းပညာနှင့် ဒေတာ",
    "Build software, protect systems, and turn data into discoveries.": "ဆော့ဖ်ဝဲ ဖန်တီးပါ၊ စနစ်တွေကို ကာကွယ်ပါ၊ ဒေတာကနေ အသစ်တွေ ရှာဖွေပါ။",
    "Business, Finance & Law": "စီးပွားရေး၊ ဘဏ္ဍာရေးနှင့် ဥပဒေ",
    "Guide organizations through financial, legal, and strategic decisions.": "အဖွဲ့အစည်းတွေကို ဘဏ္ဍာရေး၊ ဥပဒေနဲ့ မဟာဗျူဟာဆိုင်ရာ ဆုံးဖြတ်ချက်တွေ ချမှတ်ရာမှာ ကူညီပါ။",
    "Design, Media & Creative": "ဒီဇိုင်း၊ မီဒီယာနှင့် ဖန်တီးမှု",
    "Shape experiences, spaces, and stories that people remember.": "လူတွေအမှတ်ရနေမယ့် အတွေ့အကြုံတွေ၊ နေရာတွေနဲ့ ဇာတ်လမ်းတွေကို ဖန်တီးပါ။",
    "Healthcare & Life Sciences": "ကျန်းမာရေးနှင့် သက်ရှိသိပ္ပံ",
    "Care for people and study the science behind better health.": "လူတွေကို ပြုစုစောင့်ရှောက်ပြီး ကျန်းမာရေး ပိုကောင်းလာစေတဲ့ သိပ္ပံကို လေ့လာပါ။",
    "Care for people and investigate the science behind better health.": "လူတွေကို ပြုစုစောင့်ရှောက်ပြီး ကျန်းမာရေး ပိုကောင်းလာစေတဲ့ သိပ္ပံကို လေ့လာပါ။",
    "Engineering & Skilled Trades": "အင်ဂျင်နီယာနှင့် ကျွမ်းကျင်လုပ်ငန်းများ",
    "Design, build, and improve the systems our world runs on.": "နေ့စဉ်ဘဝမှာ အသုံးပြုတဲ့ စနစ်တွေကို ဒီဇိုင်းဆွဲပါ၊ တည်ဆောက်ပါ၊ ပိုကောင်းအောင် ပြုလုပ်ပါ။",
    "Education, Policy & Society": "ပညာရေး၊ မူဝါဒနှင့် လူ့အဖွဲ့အစည်း",
    "Teach, inform, and help communities make decisions.": "သင်ကြားပေးပါ၊ အသိပညာ မျှဝေပါ၊ လူမှုအသိုင်းအဝိုင်းတွေ ဆုံးဖြတ်ချက် ချမှတ်ရာမှာ ကူညီပါ။",
    "Teach, inform, and help communities make better decisions.": "သင်ကြားပေးပါ၊ အသိပညာ မျှဝေပါ၊ လူမှုအသိုင်းအဝိုင်းတွေ ပိုကောင်းတဲ့ ဆုံးဖြတ်ချက်တွေ ချမှတ်နိုင်ဖို့ ကူညီပါ။",
    "Back to home": "ပင်မစာမျက်နှာသို့ ပြန်သွားရန်",
    "Profile setup": "ပရိုဖိုင် ဖြည့်သွင်းခြင်း",
    "Profile setup progress": "ပရိုဖိုင် ဖြည့်သွင်းမှု အခြေအနေ",
    "What’s your date of birth?": "သင့်မွေးသက္ကရာဇ်က ဘာလဲ။",
    "Date of birth": "မွေးသက္ကရာဇ်",
    "What’s your MBTI?": "သင့် MBTI အမျိုးအစားက ဘာလဲ။",
    "Take the MBTI test": "MBTI စမ်းသပ်မှု ဖြေဆိုရန်",
    "Analysts": "သုံးသပ်သူများ",
    "Diplomats": "ညှိနှိုင်းသူများ",
    "Sentinels": "စောင့်ရှောက်သူများ",
    "Explorers": "စူးစမ်းသူများ",
    "What’s your dream career?": "သင် အိပ်မက်မက်တဲ့ အလုပ်အကိုင်က ဘာလဲ။",
    "Dream career": "အိပ်မက် အလုပ်အကိုင်",
    "Enter your dream career.": "သင့်အိပ်မက် အလုပ်အကိုင်ကို ထည့်ပါ။",
    "What’s your education background?": "သင့်ရဲ့ ပညာရေးအဆင့်က ဘာလဲ။",
    "Education background": "ပညာရေး နောက်ခံ",
    "Select your education level": "ပညာရေးအဆင့် ရွေးပါ",
    "Primary school": "မူလတန်း",
    "Middle school": "အလယ်တန်း",
    "High school": "အထက်တန်း",
    "Undergraduate": "ဘွဲ့ကြို",
    "Other": "အခြား",
    "Optional": "မဖြည့်လည်း ရပါသည်",
    "Back": "နောက်သို့",
    "Cancel": "မလုပ်တော့ပါ",
    "Skip": "ကျော်ရန်",
    "Continue": "ဆက်သွားရန်",
    "Finish setup": "ဖြည့်စွက်မှု အပြီးသတ်ရန်",
    "Question %step% of %total%": "မေးခွန်း %step% / %total%",
    "Not provided": "မဖြည့်ရသေးပါ",
    "Profile setup complete.": "ပရိုဖိုင် ဖြည့်သွင်းပြီးပါပြီ။",
    "Your account is ready. Complete your profile to continue.": "သင့်အကောင့် အဆင်သင့်ဖြစ်ပါပြီ။ ဆက်သွားရန် ပရိုဖိုင် ဖြည့်ပါ။",
    "Myanmar language": "မြန်မာဘာသာ",
    "Preparing your FuturiSIM": "FuturiSIM ကို ပြင်ဆင်နေသည်",
    Welcome: "ကြိုဆိုပါတယ်",
    "Welcome, %name%": "%name%၊ ကြိုဆိုပါတယ်",
    "Discover your future": "သင့်အနာဂတ်ကို ရှာဖွေပါ",
    "United States": "အမေရိကန်ပြည်ထောင်စု",
    Canada: "ကနေဒါ",
    Myanmar: "မြန်မာ",
    "FuturiSIM introduction": "FuturiSIM မိတ်ဆက်",
    "Discover a future": "အနာဂတ်ကို ရှာဖွေလိုက်ပါ",
    "with purpose.": "ရည်ရွယ်ချက်ရှိရှိ။",
    "Explore careers that match your strengths and turn your curiosity into a clear path forward.": "သင့်အားသာချက်များနှင့် ကိုက်ညီသော အလုပ်အကိုင်များကို ရှာဖွေပြီး သိလိုစိတ်ကို ရှေ့ဆက်မည့် လမ်းကြောင်းအဖြစ် ပြောင်းလဲလိုက်ပါ။",
    "Career journey": "အလုပ်အကိုင်ခရီးစဉ်",
    HS: "အထက်တန်း",
    Uni: "တက္ကသိုလ်",
    Work: "အလုပ်",
    Language: "ဘာသာစကား",
    "Student account": "ကျောင်းသားအကောင့်",
    "Create your account": "အကောင့်ဖွင့်ပါ",
    "A few details will help us personalize your journey.": "သင့်ခရီးစဉ်ကို ကိုယ်ပိုင်စိတ်ကြိုက်ဖြစ်စေရန် အချက်အလက်အနည်းငယ် ဖြည့်ပါ။",
    "First name": "အမည်",
    "Last name": "မျိုးရိုးအမည်",
    "Last name (optional)": "မျိုးရိုးအမည် (မဖြည့်လည်းရသည်)",
    "Enter your first name.": "သင့်အမည်ကို ရိုက်ထည့်ပါ။",
    "Email address": "အီးမေးလ်လိပ်စာ",
    Password: "စကားဝှက်",
    Alex: "အဲလက်စ်",
    Morgan: "မော်ဂန်",
    "At least 8 characters": "အနည်းဆုံး စာလုံး ၈ လုံး",
    "At least one capital letter": "အနည်းဆုံး စာလုံးအကြီး တစ်လုံး",
    "At least one number": "အနည်းဆုံး ဂဏန်းတစ်လုံး",
    "Not met": "မပြည့်မီသေးပါ",
    "Met": "ပြည့်မီပါသည်",
    "Meet all three password requirements.": "စကားဝှက် သတ်မှတ်ချက် သုံးခုလုံးကို ပြည့်မီအောင် ဖြည့်ပါ။",
    "Your password": "သင့်စကားဝှက်",
    "Show password": "စကားဝှက်ပြပါ",
    "Hide password": "စကားဝှက်ဖျောက်ပါ",
    "MBTI personality type": "MBTI ကိုယ်ရည်ကိုယ်သွေးအမျိုးအစား",
    "Select your type": "သင့်အမျိုးအစားကို ရွေးပါ",
    "I haven't taken it yet": "မဖြေဆိုရသေးပါ",
    "Create account": "အကောင့်ဖွင့်မည်",
    "or continue with": "သို့မဟုတ် အောက်ပါတို့ဖြင့် ဆက်လုပ်ပါ",
    "Continue with Google": "Google ဖြင့် ဆက်လုပ်ပါ",
    "Already have an account?": "အကောင့်ရှိပြီးသားလား?",
    "Job Explorer": "အလုပ်အကိုင် ရှာဖွေရန်",
    "Mini-game": "ဂိမ်းတို",
    "Compare": "နှိုင်းယှဉ်ရန်",
    "Switch to light mode": "အလင်းမုဒ်သို့ ပြောင်းရန်",
    "Switch to dark mode": "အမှောင်မုဒ်သို့ ပြောင်းရန်",
    "Log in": "ဝင်ရောက်ရန်",
    "Welcome back": "ပြန်လည်ကြိုဆိုပါတယ်",
    "Log in to FuturiSIM": "FuturiSIM သို့ ဝင်ရောက်ပါ",
    "Pick up where your career journey left off.": "သင့်အလုပ်အကိုင်ခရီးစဉ်ကို ဆက်လက်စတင်လိုက်ပါ။",
    "New to FuturiSIM?": "FuturiSIM ကို စတင်အသုံးပြုမည်လား?",
    "Create an account": "အကောင့်တစ်ခုဖွင့်ပါ",
    "Main navigation": "ပင်မလမ်းညွှန်",
    Home: "ပင်မစာမျက်နှာ",
    "Career Explorer": "အလုပ်အကိုင်ရှာဖွေရေး",
    "Day-in-the-Life": "တစ်နေ့တာအတွေ့အကြုံ",
    Comparison: "နှိုင်းယှဉ်ရန်",
    Profile: "ပရိုဖိုင်",
    "Log Out": "ထွက်ရန်",
    "Your FuturiSIM": "သင့် FuturiSIM",
    "Go to profile": "ပရိုဖိုင်သို့သွားရန်",
    "Explore your strengths, find careers that fit, and take your next step with confidence.": "သင့်အားသာချက်များကို ရှာဖွေ၊ ကိုက်ညီသည့်အလုပ်များကို တွေ့ရှိပြီး ယုံကြည်မှုရှိရှိ ရှေ့တစ်လှမ်းတက်ပါ။",
    "Explore careers": "အလုပ်အကိုင်များ ရှာဖွေရန်",
    "Your career journey": "သင့်အလုပ်အကိုင်ခရီးစဉ်",
    "Your journey": "သင့်ခရီးစဉ်",
    "YOUR JOURNEY": "သင့်ခရီးစဉ်",
    "High School": "အထက်တန်းကျောင်း",
    University: "တက္ကသိုလ်",
    Workspace: "လုပ်ငန်းခွင်",
    "A PERSONALIZED START": "သင့်အတွက် သီးသန့်အစပြုမှု",
    "Your top 3 career matches": "သင့်အတွက် ကိုက်ညီဆုံး အလုပ်အကိုင် ၃ ခု",
    "YOUR PROFILE": "သင့်ပရိုဖိုင်",
    "Your profile and top career matches": "သင့်ပရိုဖိုင်နှင့် အကိုက်ညီဆုံး အလုပ်များ",
    "Your 3 most compatible careers": "သင့်နှင့် အကိုက်ညီဆုံး အလုပ်အကိုင် ၃ ခု",
    "3 most compatible careers for %mbti%": "%mbti% အတွက် အကိုက်ညီဆုံး အလုပ်အကိုင် ၃ ခု",
    "Edit profile": "ပရိုဖိုင်ပြင်ရန်",
    "Set up your profile →": "ပရိုဖိုင်ဖြည့်ရန် →",
    "No matches yet": "ကိုက်ညီမှုများ မရှိသေးပါ",
    "MBTI not set": "MBTI မသတ်မှတ်ရသေးပါ",
    "MBTI · %mbti%": "MBTI · %mbti%",
    "Profile name": "ပရိုဖိုင်အမည်",
    "Update your profile name and MBTI type to refresh your career matches.": "အလုပ်အကိုင်ကိုက်ညီမှုများကို ပြန်လည်ရယူရန် ပရိုဖိုင်အမည်နှင့် MBTI ကို ပြင်ဆင်ပါ။",
    "Save profile": "ပရိုဖိုင်သိမ်းဆည်းရန်",
    "Saving profile...": "ပရိုဖိုင်ကို သိမ်းဆည်းနေသည်...",
    "Enter a profile name.": "ပရိုဖိုင်အမည် ထည့်ပါ။",
    "Profile updated. Your career matches are refreshed.": "ပရိုဖိုင်ကို ပြင်ဆင်ပြီး ကိုက်ညီသော အလုပ်များကို ပြန်လည်ရယူပြီးပါပြီ။",
    "Unable to update your profile. Please try again.": "ပရိုဖိုင်ကို ပြင်ဆင်၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    "MBTI type": "MBTI အမျိုးအစား",
    "take the test": "စမ်းသပ်မှု ဖြေဆိုပါ",
    "Choose your MBTI type": "သင့် MBTI အမျိုးအစားကို ရွေးပါ",
    "Update matches": "ကိုက်ညီမှုများ ပြင်ဆင်ရန်",
    "Loading your career matches...": "သင့်အလုပ်အကိုင်ကိုက်ညီမှုများကို ဖွင့်နေသည်...",
    "A GOOD PLACE TO BEGIN": "စတင်ရန် သင့်တော်သောနေရာ",
    "Explore your options": "သင့်ရွေးချယ်စရာများကို ရှာဖွေပါ",
    "Find roles that match your interests and strengths.": "သင့်စိတ်ဝင်စားမှုနှင့် အားသာချက်များနှင့် ကိုက်ညီသည့် အလုပ်များကို ရှာပါ။",
    "Browse careers →": "အလုပ်အကိုင်များ ကြည့်ရန် →",
    "Try a day on the job": "အလုပ်တစ်ခုကို တစ်နေ့တာ စမ်းကြည့်ပါ",
    "Make real-world choices in a career simulation.": "အလုပ်အကိုင်ပုံစံတူဂိမ်းတွင် လက်တွေ့ရွေးချယ်မှုများ ပြုလုပ်ပါ။",
    "Start a simulation →": "ပုံစံတူဂိမ်း စတင်ရန် →",
    "Compare your options": "သင့်ရွေးချယ်မှုများကို နှိုင်းယှဉ်ပါ",
    "Put up to three careers side by side.": "အလုပ်အကိုင် သုံးခုအထိ ယှဉ်ကြည့်ပါ။",
    "Compare careers →": "အလုပ်အကိုင်များ နှိုင်းယှဉ်ရန် →",
    "Your profile": "သင့်ပရိုဖိုင်",
    "Keep exploring →": "ဆက်လက်ရှာဖွေရန် →",
    "FIND YOUR FIT": "သင်နှင့်ကိုက်ညီတာကို ရှာပါ",
    "Explore career paths, compare salary levels, and picture your next steps.": "အလုပ်အကိုင်လမ်းကြောင်းများနှင့် လစာများကို နှိုင်းယှဉ်ပြီး နောက်တစ်ဆင့်ကို စီစဉ်ပါ။",
    "Search careers": "အလုပ်အကိုင် ရှာရန်",
    "All career salaries": "အလုပ်အကိုင်အားလုံး၏ လစာများ",
    "U.S. salaries in USD": "အမေရိကန်ဒေါ်လာဖြင့် ဖော်ပြထားသော အမေရိကန် လစာများ",
    "Sort by": "စီရန်",
    "Sort careers": "အလုပ်အကိုင်များ စီရန်",
    "Best match": "အကိုက်ညီဆုံး",
    "Sign up": "စာရင်းသွင်းရန်",
    "or use email": "သို့မဟုတ် အီးမေးလ်ဖြင့် ဆက်လုပ်ပါ",
    "Pause animation": "လှုပ်ရှားမှုကို ခေတ္တရပ်ရန်",
    "Resume animation": "လှုပ်ရှားမှု ပြန်စရန်",
    "Highest income": "အမြင့်ဆုံးဝင်ငွေ",
    "Choose a world to discover its careers.": "အလုပ်အကိုင်များကို ရှာဖွေရန် ကဏ္ဍတစ်ခု ရွေးပါ။",
    "Explore category": "ကဏ္ဍကို လေ့လာရန်",
    "Explore %category%": "%category% ကို လေ့လာရန်",
    "%count% career": "အလုပ်အကိုင် %count% ခု",
    "%count% careers": "အလုပ်အကိုင် %count% ခု",
    "No careers match your filters.": "ရွေးချယ်မှုနှင့် ကိုက်ညီသော အလုပ်အကိုင် မတွေ့ပါ။",
    "Flip card": "ကတ်လှန်ရန်",
    "Show front": "ရှေ့ဘက်ကို ပြရန်",
    "Details for %career%": "%career% အကြောင်း အသေးစိတ်",
    Responsibilities: "တာဝန်များ",
    Skills: "ကျွမ်းကျင်မှုများ",
    "Education pathway": "ပညာရေးလမ်းကြောင်း",
    "Work environment": "လုပ်ငန်းခွင် ပတ်ဝန်းကျင်",
    "Add to comparison": "နှိုင်းယှဉ်မှုထဲ ထည့်ရန်",
    "Added to comparison": "နှိုင်းယှဉ်မှုထဲ ထည့်ထားသည်",
    "Comparison tray": "နှိုင်းယှဉ်ရန် စာရင်း",
    "%count% of 3 selected": "၃ ခုအနက် %count% ခု ရွေးထားသည်",
    "Remove %career%": "%career% ကို ဖယ်ရှားရန်",
    "Compare up to three careers side by side.": "အလုပ်အကိုင် သုံးခုအထိ ယှဉ်တွဲနှိုင်းယှဉ်ပါ။",
    "Find a career": "အလုပ်အကိုင် ရှာရန်",
    "Choose a career": "အလုပ်အကိုင် ရွေးရန်",
    Country: "နိုင်ငံ",
    "Add careers from the menu above.": "အပေါ်ရှိ မီနူးမှ အလုပ်အကိုင်များ ထည့်ပါ။",
    "You can compare up to three careers. Remove one to add another.": "အလုပ်အကိုင် သုံးခုအထိ နှိုင်းယှဉ်နိုင်သည်။ နောက်တစ်ခုထည့်ရန် တစ်ခုဖယ်ရှားပါ။",
    "Career name": "အလုပ်အကိုင်အမည်",
    "No careers match that search. Try another keyword.": "ရှာဖွေမှုနှင့် ကိုက်ညီသောအလုပ် မတွေ့ပါ။ အခြားစကားလုံးဖြင့် ရှာကြည့်ပါ။",
    "MAKE AN INFORMED CHOICE": "အချက်အလက်အပေါ် အခြေခံ၍ ရွေးချယ်ပါ",
    "Career Comparison": "အလုပ်အကိုင် နှိုင်းယှဉ်မှု",
    "Compare two paths and see how their work, learning, and salary can differ.": "အလုပ်နှစ်ခု၏ တာဝန်၊ သင်ယူမှုနှင့် လစာကွာခြားချက်များကို နှိုင်းယှဉ်ပါ။",
    "Career one": "ပထမအလုပ်အကိုင်",
    "Career two": "ဒုတိယအလုပ်အကိုင်",
    "Compare careers": "အလုပ်အကိုင်များ နှိုင်းယှဉ်ရန်",
    "Your comparison will appear here": "နှိုင်းယှဉ်ချက်ကို ဤနေရာတွင် ပြပါမည်",
    "Choose two careers above to see them side by side.": "နှိုင်းယှဉ်ကြည့်ရန် အထက်တွင် အလုပ်အကိုင်နှစ်ခုကို ရွေးပါ။",
    "Close simulation": "ပုံစံတူဂိမ်း ပိတ်ရန်",
    "Add your MBTI": "သင့် MBTI ထည့်ပါ",
    "Career explorer": "အလုပ်အကိုင်ရှာဖွေသူ",
    "Your career interests will grow as you explore.": "ဆက်လက်ရှာဖွေလေ သင့်အလုပ်အကိုင်စိတ်ဝင်စားမှုများ ပိုမိုသိရှိလာလေ ဖြစ်ပါမည်။",
    "Your %mbti% profile is a starting point for exploring careers that fit you.": "သင့် %mbti% ပရိုဖိုင်သည် သင်နှင့်ကိုက်ညီသည့် အလုပ်များရှာဖွေရန် အစပြုရာဖြစ်သည်။",
    "Choose your MBTI type to see career suggestions.": "အလုပ်အကိုင်အကြံပြုချက်များကြည့်ရန် သင့် MBTI ကို ရွေးပါ။",
    "Based on your %mbti% personality type.": "သင့် %mbti% ကိုယ်ရည်ကိုယ်သွေးအမျိုးအစားအပေါ် အခြေခံထားသည်။",
    "Choose an MBTI type to see career suggestions.": "အလုပ်အကိုင်အကြံပြုချက်များကြည့်ရန် MBTI အမျိုးအစားကို ရွေးပါ။",
    "Choose an MBTI type above to see your career matches.": "ကိုက်ညီသောအလုပ်များကြည့်ရန် အထက်တွင် MBTI အမျိုးအစားကို ရွေးပါ။",
    "Add your MBTI type to discover career suggestions.": "အလုပ်အကိုင်အကြံပြုချက်များရှာရန် သင့် MBTI ကို ထည့်ပါ။",
    "Explore this career →": "ဤအလုပ်အကိုင်ကို ကြည့်ရန် →",
    "Explore this career and see how it fits your interests.": "ဤအလုပ်အကိုင်ကို လေ့လာပြီး သင့်စိတ်ဝင်စားမှုနှင့် ကိုက်ညီမှုကို ကြည့်ပါ။",
    "Not listed": "ဖော်ပြမထားပါ",
    "Lowest income": "အနိမ့်ဆုံးဝင်ငွေ",
    Strengths: "အားသာချက်များ",
    PATHWAY: "လမ်းကြောင်း",
    "Education pathway not listed yet.": "ပညာရေးလမ်းကြောင်းကို မဖော်ပြရသေးပါ။",
    "Explore the education pathway and salary levels for this career.": "ဤအလုပ်အကိုင်၏ ပညာရေးလမ်းကြောင်းနှင့် လစာအဆင့်များကို လေ့လာပါ။",
    "Add to comparison →": "နှိုင်းယှဉ်မှုထဲ ထည့်ရန် →",
    Pathway: "လမ်းကြောင်း",
    "A helpful way to choose": "ရွေးချယ်ရာတွင် အထောက်အကူပြုမည့် အချက်",
    "%career% has the highest listed maximum income in USD.": "အမေရိကန်ဒေါ်လာဖြင့် ဖော်ပြထားသော အမြင့်ဆုံးဝင်ငွေမှာ %career% ဖြစ်သည်။",
    "Think about the day-to-day work and skills you enjoy, too—salary is only one part of a good fit.": "နေ့စဉ်လုပ်ငန်းတာဝန်များနှင့် သင်နှစ်သက်သော ကျွမ်းကျင်မှုများကိုလည်း စဉ်းစားပါ—လစာသည် ကိုက်ညီမှု၏ အစိတ်အပိုင်းတစ်ခုသာ ဖြစ်သည်။",
    "Creating account...": "အကောင့်ဖွင့်နေသည်...",
    "Logging in...": "ဝင်ရောက်နေသည်...",
    "Connecting to Google...": "Google နှင့် ချိတ်ဆက်နေသည်...",
    Updating: "ပြင်ဆင်နေသည်...",
    "Your account and FuturiSIM profile are ready.": "သင့်အကောင့်နှင့် FuturiSIM ပရိုဖိုင် အဆင်သင့်ဖြစ်ပါပြီ။",
    "Requesting email...": "အီးမေးလ် တောင်းနေပါသည်...",
    "Unable to create your account. Please try again.": "အကောင့်ဖွင့်၍ မရပါ။ ထပ်မံကြိုးစားပါ။",
    "You're signed in. Welcome back!": "ဝင်ရောက်ပြီးပါပြီ။ ပြန်လည်ကြိုဆိုပါတယ်။",
    "Unable to log in. Please try again.": "ဝင်ရောက်၍ မရပါ။ ထပ်မံကြိုးစားပါ။",
    "Unable to connect with Google. Please try again.": "Google နှင့် ချိတ်ဆက်၍ မရပါ။ ထပ်မံကြိုးစားပါ။",
    "Google sign-in took too long. Please try again.": "Google ဖြင့် ဝင်ရောက်ရန် ကြာမြင့်နေပါသည်။ ထပ်မံကြိုးစားပါ။",
    "Choose an MBTI type before updating your matches.": "ကိုက်ညီမှုများ မပြင်ဆင်မီ MBTI အမျိုးအစားကို ရွေးပါ။",
    "Your MBTI profile and career matches are updated.": "သင့် MBTI ပရိုဖိုင်နှင့် အလုပ်အကိုင်ကိုက်ညီမှုများကို ပြင်ဆင်ပြီးပါပြီ။",
    "Unable to update your MBTI profile.": "သင့် MBTI ပရိုဖိုင်ကို ပြင်ဆင်၍ မရပါ။",
    "Choose two different careers to compare.": "နှိုင်းယှဉ်ရန် မတူညီသော အလုပ်အကိုင်နှစ်ခုကို ရွေးပါ။",
    "You've been signed out.": "အကောင့်မှ ထွက်ပြီးပါပြီ။",
    "No career rows are visible to this signed-in account. Check the careers data and its RLS SELECT policy. Showing sample careers.": "ဤအကောင့်တွင် အလုပ်အကိုင်အချက်အလက်များကို မမြင်ရပါ။ ဒေတာနှင့် RLS SELECT မူဝါဒကို စစ်ဆေးပါ။ နမူနာအလုပ်များကို ပြသထားသည်။",
    "Connecting to the career database...": "အလုပ်အကိုင်ဒေတာဘေ့စ်နှင့် ချိတ်ဆက်နေသည်...",
    "Could not load careers from the database: %error% Showing sample careers.": "ဒေတာဘေ့စ်မှ အလုပ်အကိုင်များကို မဖွင့်နိုင်ပါ: %error% နမူနာအလုပ်များကို ပြသထားသည်။",
    "Could not load MBTI data: %error% Showing starter suggestions.": "MBTI ဒေတာကို မဖွင့်နိုင်ပါ: %error% စတင်အသုံးပြုရန် အကြံပြုချက်များကို ပြသထားသည်။",
    "Database unavailable: %error% Showing starter suggestions for %mbti%.": "ဒေတာဘေ့စ်ကို အသုံးမပြုနိုင်ပါ: %error% %mbti% အတွက် အကြံပြုချက်များကို ပြသထားသည်။",
    "Top matches ranked for your %mbti% profile.": "သင့် %mbti% ပရိုဖိုင်အတွက် အကိုက်ညီဆုံးများကို အဆင့်လိုက်ပြထားသည်။",
    "Connecting to career data. Showing starter suggestions for %mbti% in the meantime.": "အလုပ်အကိုင်ဒေတာနှင့် ချိတ်ဆက်နေသည်။ ယာယီအားဖြင့် %mbti% အတွက် အကြံပြုချက်များကို ပြထားသည်။",
    "No ranked matches are visible for %mbti%. Check mbti_types and mbti_career_matches data and their RLS SELECT policies. Showing starter suggestions.": "%mbti% အတွက် အဆင့်သတ်မှတ်ထားသော ကိုက်ညီမှုများ မမြင်ရပါ။ mbti_types၊ mbti_career_matches ဒေတာနှင့် RLS SELECT မူဝါဒများကို စစ်ဆေးပါ။ အကြံပြုချက်များကို ပြထားသည်။",
    "INTJ - Architect": "INTJ - ဗိသုကာပညာရှင်",
    "INTP - Logician": "INTP - တွေးခေါ်ပညာရှင်",
    "ENTJ - Commander": "ENTJ - ဦးဆောင်သူ",
    "ENTP - Debater": "ENTP - ဆွေးနွေးငြင်းခုံသူ",
    "INFJ - Advocate": "INFJ - အားပေးကူညီသူ",
    "INFP - Mediator": "INFP - ကြားဝင်ညှိနှိုင်းသူ",
    "ENFJ - Protagonist": "ENFJ - လမ်းပြခေါင်းဆောင်",
    "ENFP - Campaigner": "ENFP - စိတ်အားထက်သန်သူ",
    "ISTJ - Logistician": "ISTJ - စနစ်တကျ စီမံသူ",
    "ISFJ - Defender": "ISFJ - ကာကွယ်စောင့်ရှောက်သူ",
    "ESTJ - Executive": "ESTJ - စီမံခန့်ခွဲသူ",
    "ESFJ - Consul": "ESFJ - အကြံပေးကူညီသူ",
    "ISTP - Virtuoso": "ISTP - လက်တွေ့ကျွမ်းကျင်သူ",
    "ISFP - Adventurer": "ISFP - စူးစမ်းသူ",
    "ESTP - Entrepreneur": "ESTP - စွန့်ဦးတီထွင်သူ",
    "ESFP - Entertainer": "ESFP - ဖျော်ဖြေတင်ဆက်သူ"
};

function t(message, values = {}) {
    let translated = currentLanguage === "my" ? burmeseTranslations[message] || message : message;
    Object.entries(values).forEach(([key, value]) => {
        translated = translated.replaceAll(`%${key}%`, String(value));
    });
    return translated;
}

function translateElement(element) {
    const textNode = Array.from(element.childNodes).find((node) =>
        node.nodeType === Node.TEXT_NODE && node.textContent.trim()
    );
    if (textNode) {
        const leadingSpace = textNode.textContent.match(/^\s*/)[0];
        const trailingSpace = textNode.textContent.match(/\s*$/)[0];
        textNode.textContent = `${leadingSpace}${t(element.dataset.i18n)}${trailingSpace}`;
    } else {
        element.textContent = t(element.dataset.i18n);
    }
}

function getUserProfile(user) {
    const metadata = user?.user_metadata || {};
    const provider = user?.app_metadata?.provider
        || user?.identities?.find((identity) => identity.provider)?.provider;
    const googleName = metadata.full_name || metadata.name;
    const accountName = [metadata.first_name, metadata.last_name].filter(Boolean).join(" ").trim();
    const savedName = typeof metadata.display_name === "string" ? metadata.display_name.trim() : "";
    const displayName = savedName
        || (provider === "google" ? googleName || accountName : accountName || googleName)
        || user?.email?.split("@")[0]
        || t("Career explorer");
    const mbti = String(metadata.mbti || "").toUpperCase();
    const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

    return { displayName, mbti, initials: initials || "U" };
}

function applyLanguage(language) {
    currentLanguage = language === "my" ? "my" : "en";
    document.documentElement.lang = currentLanguage;

    document.querySelectorAll("[data-i18n]").forEach(translateElement);
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
        element.title = t(element.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
        element.setAttribute("aria-label", t(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-language-switch]").forEach((toggle) => {
        toggle.setAttribute("aria-checked", String(currentLanguage === "my"));
    });

    updateGameFullscreen();
    applyTheme(document.documentElement.dataset.theme);
    localizeProfileControls();
    if (activeUser) renderAccountProfile();
    if (!document.querySelector("#profile-page").hidden) renderGameResults();
    if (onboardingUserId) renderOnboardingStep();
    document.title = workspace.hidden
        ? `${t("Welcome")} | FuturiSIM`
        : `FuturiSIM | ${t("Discover your future")}`;
    if (onboardingUserId) document.title = `${t("Profile setup")} | FuturiSIM`;
    if (!activeUser) renderGuestPage();
    else renderCommunityPage();
    renderCareers();
    renderRankings();
    renderTopMatches();
    renderRoadmap();
    renderComparison();
}

document.querySelectorAll("[data-language-switch]").forEach((toggle) => {
    toggle.addEventListener("click", () => applyLanguage(currentLanguage === "en" ? "my" : "en"));
});

function applyTheme(theme) {
    const normalizedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = normalizedTheme;
    document.querySelectorAll("[data-city-art]").forEach((image) => {
        const source = cityArtSource(image.dataset.cityArt);
        if (image.getAttribute("src") !== source) image.src = source;
    });


    const toggle = document.querySelector("#theme-toggle");
    const icon = toggle?.querySelector(".theme-toggle-icon");
    if (toggle && icon) {
        const isDark = normalizedTheme === "dark";
        icon.textContent = isDark ? "☀" : "☾";
        const label = t(isDark ? "Switch to light mode" : "Switch to dark mode");
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    themeMeta?.setAttribute("content", normalizedTheme === "dark" ? "#101326" : "#FFFFFF");
}

applyTheme(document.documentElement.dataset.theme);

document.querySelector("#theme-toggle").addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try { localStorage.setItem("careerverse-theme", theme); } catch {}
});

function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => {
        toast.classList.remove("show", "error");
    }, 6000);
}

function getSupabaseClient() {
    if (!supabaseClient) {
        throw new Error("Unable to load the sign-in service. Check your connection and try again.");
    }

    return supabaseClient;
}

function setButtonBusy(button, isBusy, label) {
    if (!button.dataset.defaultMarkup) {
        button.dataset.defaultMarkup = button.innerHTML;
    }

    button.disabled = isBusy;
    button.textContent = isBusy ? t(label) : "";
    if (!isBusy) {
        button.innerHTML = button.dataset.defaultMarkup;
        if (button.dataset.i18n) translateElement(button);
        button.querySelectorAll("[data-i18n]").forEach(translateElement);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getRelation(value) {
    return Array.isArray(value) ? value[0] || {} : value || {};
}

function slugify(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function normalizeCareer(row) {
    const category = getRelation(row.categories);
    const salaryRows = Array.isArray(row.career_salaries) ? row.career_salaries : [];
    const usdRow = salaryRows.find((salaryRow) => {
        const country = getRelation(salaryRow.countries);
        return country.country_name === "United States" && country.currency_code === "USD";
    });
    const asAmount = (value) => {
        if (value === null || value === undefined || value === "") return null;
        const amount = Number(value);
        return Number.isFinite(amount) ? amount : null;
    };
    const salary = usdRow ? {
        entry: asAmount(usdRow.low_range_salary),
        senior: asAmount(usdRow.high_range_salary)
    } : null;

    const slug = slugify(row.career_name);
    const [description, responsibilities, skills, environment] = careerDetails[slug] || [];
    return {
        id: String(row.id),
        slug,
        name: row.career_name,
        categoryId: String(row.category_id ?? category.id ?? ""),
        category: category.name || "Career",
        description,
        responsibilities,
        skills,
        environment,
        path: row.education_path,
        salary
    };
}

const CAREER_SELECT = "id,category_id,career_name,education_path,categories(id,name),career_salaries(low_range_salary,high_range_salary,countries(country_name,currency_code))";

async function loadCareerData(userId) {
    if (!supabaseClient) {
        throw new Error("Supabase is unavailable.");
    }

    const { data, error } = await supabaseClient.from("careers")
        .select(CAREER_SELECT)
        .order("career_name");
    if (userId !== careerDataUserId) return;
    careers = !error && data?.length ? data.map(normalizeCareer) : fallbackCareers;
    renderComparison();
}

function loadCareerDataForUser(user) {
    if (!user?.id || !supabaseClient) return;
    if (careerDataUserId === user.id) return careerDataLoadPromise;

    careerDataUserId = user.id;
    const legacyLoad = loadCareerData(user.id).catch(() => {
        if (careerDataUserId !== user.id) return;
        careers = fallbackCareers;
        renderComparison();
    });
    careerDataLoadPromise = Promise.all([legacyLoad, loadExplorerCatalog()]);
    return careerDataLoadPromise;
}

function showAuth() {
    if (activeUser) oauthDestination = "";
    closeGame();
    activeUser = null;
    if (roadmapDialog.open) roadmapDialog.close();
    if (passwordDialog.open && passwordMode !== "request") passwordDialog.close();
    matchRequestId += 1;
    careerDataUserId = null;
    careerDataLoadPromise = null;
    careers = fallbackCareers;
    resetExplorer();
    restoreComparison(null);
    renderCareers();
    renderComparison();
    onboardingUserId = null;
    onboardingStep = 0;
    onboardingForm.reset();
    closeProfileEditor();
    if (avatarDialog.open) avatarDialog.close();
    renderProfileAvatars("U");
    renderProfileDetails();
    matchState = { status: "no-mbti", matches: [] };
    renderTopMatches();
    workspace.hidden = true;
    renderGuestPage();
}

function renderCommunityPage() {
    const route = window.location.pathname.split("/")[1];
    const current = communityPages.get(route);
    communityPages.forEach((page) => { page.hidden = page !== current; });
    document.querySelectorAll("[data-community-link]").forEach((link) => {
        if (link.dataset.communityLink === route) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    if (!current) return false;
    loadingScreen.hidden = true;
    publicHome.hidden = authShell.hidden = workspace.hidden = true;
    document.querySelectorAll("[data-page-link][aria-current]").forEach((link) => link.removeAttribute("aria-current"));
    document.title = `${current.querySelector("h1").textContent} | FuturiSIM`;
    return true;
}

function showWorkspace(user) {
    if (activeUser?.id !== user.id) {
        closeGame();
        restoreComparison(user.id);
    }
    activeUser = user;
    publicHome.hidden = true;
    authShell.hidden = true;
    workspace.hidden = false;

    const metadata = user.user_metadata || {};
    const needsSetup = metadata.onboarding_complete === false ||
        (metadata.onboarding_complete !== true && !Object.hasOwn(mbtiGroups, getUserProfile(user).mbti));
    if (needsSetup) {
        const starting = onboardingUserId !== user.id;
        if (starting) {
            onboardingUserId = user.id;
            onboardingForm.reset();
            onboardingForm.elements.mbti.value = getUserProfile(user).mbti;
            if (avatarOptions.has(metadata.avatar)) onboardingForm.elements.avatar.value = metadata.avatar;
            onboardingStep = 0;
            showFormError(onboardingError, "");
        }
        updateHeader(true);
        showPage("onboarding");
        renderOnboardingStep(starting);
        document.title = `${t("Profile setup")} | FuturiSIM`;
        renderCommunityPage();
        return;
    }

    const finishedSetup = onboardingUserId === user.id;
    onboardingUserId = null;
    onboardingStep = 0;
    onboardingForm.reset();
    renderAccountProfile();
    openWorkspaceDestination(finishedSetup);
}

function renderAccountProfile() {
    const { displayName, mbti, initials } = getUserProfile(activeUser);
    renderProfileAvatars(initials, activeUser.user_metadata?.avatar);
    document.querySelector("#home-profile-name").textContent = displayName;
    document.querySelector("#home-profile-mbti").textContent = mbti
        ? t("MBTI · %mbti%", { mbti })
        : t("MBTI not set");
    document.querySelector("#home-top-careers-heading").textContent = t("Your Career Matches");
    renderProfileDetails();
}

function openWorkspaceDestination(finishedSetup) {
    const user = activeUser;
    const destination = guestRoute().destination || oauthDestination;
    oauthDestination = "";
    updateHeader(true);
    document.title = `FuturiSIM | ${t("Discover your future")}`;
    if (window.location.search || window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
    }
    showPage(["comparison", "profile", "help"].includes(destination)
        ? destination : finishedSetup && !destination ? "profile" : "home");
    renderCommunityPage();
    if (finishedSetup) {
        document.querySelector(".page-view.active h1")?.focus();
        window.scrollTo(0, 0);
    }
    if (destination === "game") openGame();
    const careerLoad = loadCareerDataForUser(user);
    if (destination === "explorer" || /^[1-6]$/.test(destination)) {
        showPage("explorer");
        careerLoad?.then(() => {
            if (activeUser?.id === user.id && !document.querySelector("#explorer-page").hidden && !selectedCategoryId) {
                selectCategory(/^[1-6]$/.test(destination) ? destination : null);
            }
        });
    }
    loadTopMatches(user);
}

function updateHeader(signedIn) {
    careerCounselor.setAccount(signedIn ? activeUser.id : null);
    document.querySelectorAll(".entry-header [data-guest-only], .site-footer [data-guest-only]").forEach((link) => { link.hidden = signedIn; });
    document.querySelectorAll(".entry-header [data-member-only], .site-footer [data-member-only]").forEach((link) => {
        link.hidden = !signedIn || (Boolean(onboardingUserId) && !link.hasAttribute("data-logout"));
    });
    entryHeader.querySelector("#entry-home-link").hidden = Boolean(onboardingUserId);
}

function showPage(pageName) {
    if (onboardingUserId) pageName = "onboarding";
    if (pageName !== "game") closeGame();
    closeProfileEditor();
    document.querySelectorAll(".page-view").forEach((page) => {
        const isCurrent = page.id === `${pageName}-page`;
        page.hidden = !isCurrent;
        page.classList.toggle("active", isCurrent);
    });
    document.querySelectorAll(".entry-links [data-page-link], .profile-shortcut, .footer-links [data-page-link]").forEach((link) => {
        const isCurrent = link.dataset.pageLink === pageName;
        if (isCurrent) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    renderComparisonTray(getComparisonCareers());
    if (pageName === "game") mountGame();
    if (pageName === "profile") renderGameResults();
}

function renderTopMatches() {
    const { status, matches, mbti } = matchState;
    const matchContainer = document.querySelector("#top-matches");
    const homeMatchList = document.querySelector("#home-top-careers");
    const summary = document.querySelector("#matches-summary");
    const messages = {
        "no-mbti": "Take the personality test, then save your MBTI result in Edit profile.",
        loading: "Loading your career matches...",
        empty: "Career suggestions are unavailable for this MBTI type.",
        error: "Career suggestions could not be loaded."
    };
    summary.textContent = status === "ready"
        ? t("Explore these %mbti% career suggestions as starting points for your own interests.", { mbti })
        : t(messages[status]);
    matchContainer.setAttribute("aria-busy", String(status === "loading"));
    document.querySelector("#matches-test").hidden = status !== "no-mbti";
    document.querySelector("#matches-retry").hidden = status !== "error";
    if (status !== "ready") {
        matchContainer.innerHTML = status === "loading" ? Array.from({ length: 3 }, (_, index) =>
            `<div class="recommendation-skeleton" data-rank="${index + 1}" aria-hidden="true"><span></span><span></span><span></span></div>`
        ).join("") : "";
        homeMatchList.innerHTML = status === "no-mbti"
            ? `<li class="home-match-empty"><span>${escapeHTML(t("No matches yet"))}</span><button type="button" class="text-action" data-profile-link>${escapeHTML(t("Set up your profile →"))}</button></li>`
            : `<li class="home-match-empty">${escapeHTML(t(messages[status]))}</li>`;
        return;
    }

    homeMatchList.innerHTML = matches.map(({ career, rank }) => `
        <li>
            <span class="home-match-rank">${String(rank).padStart(2, "0")}</span>
            <button type="button" class="home-match-career" data-match-career="${escapeHTML(career.id)}">${escapeHTML(career.name)}</button>
        </li>`).join("");
    matchContainer.innerHTML = matches.map(({ career, rank, rationale }) => `
        <article class="recommendation-card" data-rank="${rank}" data-world="${worldArt(career.categoryId)}">
            ${renderCareerArt(career)}
            <div class="recommendation-copy">
                <span class="recommendation-rank">#${rank}</span>
                <span class="world-category">${escapeHTML(career.category)}</span>
                <h3>${escapeHTML(career.name)}</h3>
                ${renderGrowth(career)}
                <p>${escapeHTML(rationale)}</p>
                <button type="button" class="world-button" data-match-career="${escapeHTML(career.id)}"
                    aria-label="${escapeHTML(t("Explore career: %career%", { career: career.name }))}">${escapeHTML(t("Explore Career"))}</button>
                ${roadmapButton(career, "View Roadmap")}
            </div>
        </article>`).join("");
}

async function loadTopMatches(user) {
    const requestId = ++matchRequestId;
    const mbti = getUserProfile(user).mbti;
    matchState = { mbti, status: mbti ? "loading" : "no-mbti", matches: [] };
    renderTopMatches();
    if (!mbti) return;

    try {
        const { data, error } = await supabaseClient.from("mbti_career_recommendations")
            .select("recommendation_rank,rationale,careers!inner(id,title,category_id,demand_growth_pct,projection_start_year,projection_end_year,projection_geography,career_categories!inner(name))")
            .eq("mbti_type", mbti)
            .order("recommendation_rank")
            .limit(3);
        if (requestId !== matchRequestId) return;
        if (error) throw error;
        const matches = (data || []).map(({ recommendation_rank, rationale, careers: row }) => ({
            career: catalogCareer(row, row.career_categories.name),
            rank: recommendation_rank,
            rationale
        }));
        const complete = matches.length === 3 && new Set(matches.map(({ career }) => career.id)).size === 3
            && matches.every(({ rank }, index) => rank === index + 1);
        matchState = { mbti, status: complete ? "ready" : "empty", matches: complete ? matches : [] };
    } catch {
        if (requestId !== matchRequestId) return;
        matchState = { mbti, status: "error", matches: [] };
    }
    renderTopMatches();
}

document.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
        const passwordInput = document.getElementById(toggle.dataset.passwordToggle);
        const willShow = passwordInput.type === "password";
        passwordInput.type = willShow ? "text" : "password";
        toggle.setAttribute("aria-pressed", String(willShow));
        toggle.setAttribute("aria-label", t(willShow ? "Hide password" : "Show password"));
    });
});

function guestRoute() {
    const [page, destination = ""] = window.location.hash.slice(1).split("/");
    return {
        page: ["signup", "login"].includes(page) ? page : "home",
        destination: /^(explorer|comparison|game|profile|help|[1-6])$/.test(destination) ? destination : ""
    };
}

function renderGuestPage(focusHeading = false) {
    if (activeUser) return;
    const { page, destination } = guestRoute();
    const onHome = page === "home";
    const onLogin = page === "login";
    const view = onLogin ? loginView : signupView;
    updateHeader(false);
    if (renderCommunityPage()) return;
    publicHome.hidden = !onHome;
    authShell.hidden = onHome;
    signupView.hidden = onLogin;
    loginView.hidden = !onLogin;
    const homeLink = entryHeader.querySelector("#entry-home-link");
    if (onHome) homeLink.setAttribute("aria-current", "page");
    else homeLink.removeAttribute("aria-current");
    document.querySelectorAll(".footer-links [data-page-link][aria-current]").forEach((link) => link.removeAttribute("aria-current"));
    if (onHome) document.querySelector('.footer-links [data-page-link="home"]').setAttribute("aria-current", "page");

    document.querySelectorAll("[data-auth-switch], .entry-actions a[data-guest-only]").forEach((link) => {
        const target = link.dataset.authSwitch || link.hash.split("/")[0].slice(1);
        link.href = `#${target}${destination ? "/" + destination : ""}`;
    });
    const heading = onHome ? document.querySelector("#public-home-title") : view.querySelector("h1");
    document.title = `${heading.textContent} | FuturiSIM`;
    if (focusHeading) {
        heading.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }
}

window.addEventListener("hashchange", () => renderGuestPage(true));
window.addEventListener("popstate", () => {
    if (!activeUser) renderGuestPage();
    else if (!renderCommunityPage()) workspace.hidden = false;
});

document.querySelectorAll("[data-entry-motion]").forEach((button) => {
    button.addEventListener("click", () => {
        const sceneOwner = button.closest("#public-home, #home-page, .entry-auth-art");
        const paused = sceneOwner.classList.toggle("motion-paused");
        button.setAttribute("aria-pressed", String(paused));
        button.textContent = t(paused ? "Resume animation" : "Pause animation");
    });
});

function initPublicWorldCarousel() {
    const carousel = document.querySelector("#public-worlds-carousel");
    const motionButton = document.querySelector("#public-worlds-motion");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let paused = false;
    let pointer = null;
    let direction = 1;
    let lastPosition = carousel.scrollLeft;
    let resumeAt = 0;

    function pauseForInput() {
        resumeAt = performance.now() + 650;
    }

    motionButton.addEventListener("click", () => {
        paused = !paused;
        motionButton.dataset.i18n = paused ? "Resume animation" : "Pause animation";
        translateElement(motionButton);
    });
    function syncMotionPreference() {
        motionButton.hidden = reducedMotion.matches;
    }
    reducedMotion.addEventListener("change", syncMotionPreference);
    syncMotionPreference();

    carousel.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        pointer = { id: event.pointerId, x: event.clientX, left: carousel.scrollLeft, mouse: event.pointerType === "mouse" };
        pauseForInput();
        if (pointer.mouse) {
            carousel.setPointerCapture(event.pointerId);
            carousel.classList.add("is-dragging");
        }
    });
    carousel.addEventListener("pointermove", (event) => {
        if (pointer?.id !== event.pointerId || !pointer.mouse) return;
        carousel.scrollLeft = pointer.left + pointer.x - event.clientX;
    });
    function release(event) {
        if (pointer?.id !== event.pointerId) return;
        pointer = null;
        carousel.classList.remove("is-dragging");
        pauseForInput();
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    carousel.addEventListener("lostpointercapture", release);
    carousel.addEventListener("wheel", pauseForInput, { passive: true });
    carousel.addEventListener("scroll", () => {
        if (carousel.scrollLeft !== lastPosition) pauseForInput();
    }, { passive: true });

    window.setInterval(() => {
        if (document.hidden || publicHome.hidden || paused || reducedMotion.matches || pointer
            || carousel.matches(":focus-visible") || performance.now() < resumeAt) return;
        const bounds = carousel.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
        const end = carousel.scrollWidth - carousel.clientWidth;
        if (end <= 0) return;
        if (carousel.scrollLeft <= 0) direction = 1;
        else if (carousel.scrollLeft >= end - 1) direction = -1;
        carousel.scrollLeft += direction;
        lastPosition = carousel.scrollLeft;
    }, 40);
}

initPublicWorldCarousel();

const signupPassword = document.querySelector("#signup-password");
const signupPasswordRules = [...document.querySelectorAll("[data-password-rule]")];

function passwordRequirements(password) {
    return {
        length: [...password].length >= 8,
        uppercase: /\p{Lu}/u.test(password),
        number: /\p{Nd}/u.test(password)
    };
}

function updateSignupPasswordRules() {
    const password = signupPassword.value;
    const checks = passwordRequirements(password);

    for (const rule of signupPasswordRules) {
        const met = checks[rule.dataset.passwordRule];
        const status = rule.querySelector("[data-password-status]");
        const label = met ? "Met" : "Not met";
        if (status.dataset.i18n === label) continue;
        rule.dataset.met = String(met);
        status.dataset.i18n = label;
        status.textContent = t(label);
    }

    return Object.values(checks).every(Boolean);
}

signupPassword.addEventListener("input", updateSignupPasswordRules);
signupPassword.addEventListener("change", updateSignupPasswordRules);
signupForm.addEventListener("reset", () => queueMicrotask(updateSignupPasswordRules));

const loginEmail = document.querySelector("#login-email");
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const firstName = String(formData.get("first_name")).trim();
    const lastName = String(formData.get("last_name")).trim();
    if (!firstName) {
        showToast(t("Enter your first name."), true);
        signupForm.elements.first_name.focus();
        return;
    }
    if (!updateSignupPasswordRules()) {
        showToast(t("Meet all three password requirements."), true);
        signupPassword.focus();
        return;
    }
    if (!signupForm.reportValidity()) return;

    const submitButton = signupForm.querySelector(".submit");
    setButtonBusy(submitButton, true, "Creating account...");
    toast.classList.remove("show", "error");

    try {
        const { data, error } = await getSupabaseClient().auth.signUp({
            email: String(formData.get("email")).trim(),
            password: String(formData.get("password")),
            options: {
                data: {
                    first_name: firstName,
                    last_name: lastName,
                    onboarding_complete: false
                }
            }
        });

        if (error) throw error;

        if (!data.session) throw new Error("Signup did not start a session. Check the email signup settings.");
        showWorkspace(data.user);
        showToast(t("Your account is ready. Complete your profile to continue."));
        signupForm.reset();
    } catch (error) {
        const message = error?.message || "Unable to create your account. Please try again.";
        showToast(t(message), true);
    } finally {
        setButtonBusy(submitButton, false, "Creating account...");
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!loginForm.reportValidity()) return;

    const formData = new FormData(loginForm);
    const submitButton = loginForm.querySelector(".submit");
    setButtonBusy(submitButton, true, "Logging in...");
    toast.classList.remove("show", "error");

    try {
        const { data, error } = await getSupabaseClient().auth.signInWithPassword({
            email: String(formData.get("email")).trim(),
            password: String(formData.get("password"))
        });

        if (error) throw error;
        showWorkspace(data.user);
        showToast(t("You're signed in. Welcome back!"));
    } catch (error) {
        showToast(t(error instanceof Error ? error.message : "Unable to log in. Please try again."), true);
    } finally {
        setButtonBusy(submitButton, false, "Logging in...");
    }
});

const passwordDialog = document.querySelector("#password-dialog");
const passwordForm = document.querySelector("#password-form");
const passwordSubmit = document.querySelector("#submit-password");
const passwordCancel = document.querySelector("#cancel-password");
const resetEmail = document.querySelector("#reset-email");
const currentPassword = document.querySelector("#current-password");
const newPassword = document.querySelector("#new-password");
const confirmPassword = document.querySelector("#confirm-password");
const passwordError = document.querySelector("#password-dialog-error");
let passwordMode = null;
let recoveryUser = null;

function setPasswordDialogText(element, message) {
    element.dataset.i18n = message;
    element.textContent = t(message);
}

function showPasswordDialog(mode) {
    passwordMode = mode;
    passwordForm.reset();
    showFormError(passwordError, "");
    const requesting = mode === "request";
    resetEmail.disabled = !requesting;
    currentPassword.disabled = mode !== "change";
    newPassword.disabled = confirmPassword.disabled = requesting;
    document.querySelector("#reset-email-field").hidden = resetEmail.disabled;
    document.querySelector("#current-password-field").hidden = currentPassword.disabled;
    document.querySelector("#new-password-fields").hidden = requesting;
    if (requesting) resetEmail.value = loginEmail.value.trim();

    setPasswordDialogText(document.querySelector("#password-dialog-title"),
        requesting ? "Reset your password" : mode === "change" ? "Change password" : "Choose a new password");
    setPasswordDialogText(passwordSubmit, requesting ? "Send reset link" : "Save password");
    if (!passwordDialog.open) passwordDialog.showModal();
    (requesting ? resetEmail : mode === "change" ? currentPassword : newPassword).focus();
}

document.querySelector("#forgot-password").addEventListener("click", () => showPasswordDialog("request"));
document.querySelector("#account-settings").addEventListener("click", () => {
    if (activeUser) showPasswordDialog("change");
});

async function cancelPasswordDialog() {
    if (passwordSubmit.disabled) return;
    if (passwordMode === "recovery") {
        passwordSubmit.disabled = passwordCancel.disabled = true;
        try {
            const { error } = await getSupabaseClient().auth.signOut({ scope: "local" });
            if (error) throw error;
            recoveryUser = null;
            recoveryRedirect = false;
            window.history.replaceState(null, "", "/#login");
            showGuestLogin();
        } catch {
            showFormError(passwordError, "Unable to close the recovery session. Please try again.");
            return;
        } finally {
            passwordSubmit.disabled = passwordCancel.disabled = false;
        }
    }
    passwordDialog.close();
}

function showGuestLogin() {
    if (activeUser) showAuth();
    else renderGuestPage(true);
}

passwordCancel.addEventListener("click", cancelPasswordDialog);
passwordDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    cancelPasswordDialog();
});
passwordDialog.addEventListener("close", () => {
    if (!passwordDialog.open) {
        passwordForm.reset();
        passwordMode = null;
    }
});

passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (passwordSubmit.disabled || !passwordMode || !passwordForm.reportValidity()) return;
    const mode = passwordMode;
    const account = mode === "recovery" ? recoveryUser : activeUser;
    if (mode !== "request" && !account) return;
    showFormError(passwordError, "");
    if (mode !== "request") {
        if (!Object.values(passwordRequirements(newPassword.value)).every(Boolean)) {
            showFormError(passwordError, "Meet all three password requirements.");
            newPassword.focus();
            return;
        }
        if (newPassword.value !== confirmPassword.value) {
            showFormError(passwordError, "The new passwords do not match.");
            confirmPassword.focus();
            return;
        }
    }

    passwordSubmit.disabled = passwordCancel.disabled = true;
    try {
        const auth = getSupabaseClient().auth;
        if (mode === "request") {
            const { error } = await auth.resetPasswordForEmail(resetEmail.value.trim(), {
                redirectTo: new URL("/?reset-password=1", window.location.origin).href
            });
            if (error && error.code !== "user_not_found") throw error;
            passwordDialog.close();
            showToast(t("If an account exists for that email, a password reset link is on its way."));
            return;
        }

        const attributes = { password: newPassword.value };
        if (mode === "change") {
            const password = currentPassword.value;
            // Verify credentials without replacing the signed-in browser session.
            const verifier = window.supabase.createClient(supabaseConfig.url, supabaseConfig.key, {
                auth: {
                    storageKey: "futurisim-password-verification",
                    persistSession: false,
                    autoRefreshToken: false,
                    detectSessionInUrl: false
                }
            }).auth;
            const { data: verified, error: verificationError } = await verifier.signInWithPassword({
                email: account.email,
                password
            });
            if (verificationError) throw verificationError;
            const { error: signOutError } = await verifier.signOut({ scope: "local" });
            if (signOutError) throw signOutError;

            const { data: { session }, error: sessionError } = await auth.getSession();
            if (sessionError) throw sessionError;
            if (verified.user?.id !== account.id || session?.user.id !== account.id) {
                throw new Error("The account changed during password verification.");
            }
            attributes.current_password = password;
        }
        const { data, error } = await auth.updateUser(attributes);
        if (error) throw error;
        if (!data.user || data.user.id !== account.id) throw new Error("Unable to save your password. Please try again.");
        passwordDialog.close();
        if (mode === "recovery") {
            recoveryUser = null;
            recoveryRedirect = false;
            window.history.replaceState(null, "", "/");
            showWorkspace(data.user);
        }
        showToast(t("Your password was updated."));
    } catch (error) {
        const incorrectPassword = mode === "change" &&
            ["invalid_credentials", "current_password_mismatch"].includes(error?.code);
        const message = mode === "request" ? "Could not send a reset link. Please try again."
            : incorrectPassword ? "The current password is incorrect."
            : error?.code === "same_password" ? "Choose a different password."
            : "Unable to save your password. Please try again.";
        showFormError(passwordError, message);
        if (incorrectPassword) currentPassword.focus();
    } finally {
        passwordSubmit.disabled = passwordCancel.disabled = false;
    }
});

document.querySelectorAll("[data-google-signin]").forEach((button) => {
    button.addEventListener("click", async () => {
        setButtonBusy(button, true, "Connecting to Google...");
        toast.classList.remove("show", "error");

        let timeoutId;
        try {
            const redirect = getSupabaseClient().auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}${window.location.pathname}`,
                    skipBrowserRedirect: true
                }
            });
            const timeout = new Promise((_, reject) => {
                timeoutId = window.setTimeout(() => {
                    reject(new Error(t("Google sign-in took too long. Please try again.")));
                }, 10000);
            });
            const { data, error } = await Promise.race([redirect, timeout]);
            if (error) throw error;
            if (!data?.url) throw new Error(t("Unable to connect with Google. Please try again."));
            try {
                sessionStorage.setItem("careerverse-oauth-destination", guestRoute().destination);
            } catch {
                // OAuth still works when session storage is unavailable.
            }
            window.location.assign(data.url);
        } catch (error) {
            showToast(error instanceof Error ? error.message : t("Unable to connect with Google. Please try again."), true);
        } finally {
            window.clearTimeout(timeoutId);
            setButtonBusy(button, false, "Connecting to Google...");
        }
    });
});

const onboardingForm = document.querySelector("#onboarding-form");
const onboardingSteps = [...onboardingForm.querySelectorAll("[data-onboarding-step]")];
const onboardingNext = document.querySelector("#onboarding-next");
const onboardingBack = document.querySelector("#onboarding-back");
const onboardingError = document.querySelector("#onboarding-error");
const profileForm = document.querySelector("#profile-form");
const profileDetails = document.querySelector("#profile-details");
const profileError = document.querySelector("#profile-error");
const editProfileButton = document.querySelector("#edit-profile");
let onboardingStep = 0;
let onboardingUserId = null;
let onboardingSaving = false;

const avatarDialog = document.querySelector("#avatar-dialog");
const avatarForm = document.querySelector("#avatar-form");
const avatarError = document.querySelector("#avatar-error");
const avatarEditButton = document.querySelector("#change-avatar");
const avatarCancelButton = document.querySelector("#cancel-avatar");
const schoolLevels = new Set(["Primary school", "Middle school", "High school"]);

const avatarOptions = new Map([
    ["office", "Office"], ["lawyer", "Lawyer"], ["hoodie", "Hoodie"],
    ["engineer", "Engineer"], ["doctor", "Doctor"], ["chemistry", "Chemist"]
].flatMap(([role, label]) => [
    [`${role}_girl`, { label, variant: 1 }],
    [`${role}_boy`, { label, variant: 2 }]
]));

document.querySelectorAll("[data-avatar-wall]").forEach((wall) => {
    wall.innerHTML = [...avatarOptions].map(([id, { label, variant }]) => `
        <label class="avatar-tile">
            <input class="sr-only" type="radio" name="avatar" value="${id}" required>
            <span class="avatar-tile-art"><img src="art/avatars/${id}.png" alt="" width="96" height="96" loading="lazy"></span>
            <span class="avatar-tile-caption"><span data-i18n="${label}">${label}</span> ${variant}</span>
        </label>`
    ).join("");
});

function renderProfileAvatars(initials, avatar) {
    for (const slot of document.querySelectorAll("#topbar-avatar, #home-profile-avatar, #settings-avatar")) {
        if (avatarOptions.has(avatar)) {
            const image = document.createElement("img");
            image.src = `art/avatars/${avatar}.png`;
            image.alt = "";
            slot.replaceChildren(image);
        } else {
            slot.textContent = initials;
        }
    }
}

function matchesEducation(branch, education) {
    return !branch || (branch === "school" ? schoolLevels.has(education) : education === "Undergraduate");
}

function getOnboardingSteps() {
    const education = onboardingForm.elements.education.value;
    return onboardingSteps.filter((step) => matchesEducation(step.dataset.forEducation, education));
}

const today = new Date();
onboardingForm.elements.birth_date.max = [
    today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")
].join("-");

const profileFields = onboardingSteps.filter((step) => step.dataset.fieldLabel).map((step) => {
    const control = step.querySelector("input, select").cloneNode(true);
    control.id = `profile-${control.name}`;
    control.required = false;
    const label = document.createElement("label");
    label.htmlFor = control.id;
    label.dataset.i18n = step.dataset.fieldLabel;
    label.textContent = step.dataset.fieldLabel;
    const field = document.createElement("div");
    field.className = "field";
    field.append(label, control);
    const testLink = step.querySelector("a");
    if (testLink) field.append(testLink.cloneNode(true));
    document.querySelector("#profile-fields").append(field);
    return { control, field, name: control.name, label: step.dataset.fieldLabel, branch: step.dataset.forEducation };
});

function localizeProfileControls() {
    document.querySelectorAll("[data-group-name]").forEach((group) => {
        group.label = t(group.dataset.groupName);
    });
}

function renderProfileDetails() {
    if (!activeUser) {
        profileDetails.replaceChildren();
        return;
    }
    const { displayName, mbti } = getUserProfile(activeUser);
    const values = { ...activeUser.user_metadata, display_name: displayName, mbti };
    const education = values.education;
    for (const name of ["education", "school_type", "myanmar_region"]) {
        if (values[name]) values[name] = t(values[name]);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(values.birth_date || "")) {
        const date = new Date(`${values.birth_date}T00:00:00Z`);
        if (!Number.isNaN(date.getTime())) {
            values.birth_date = new Intl.DateTimeFormat(currentLanguage, { dateStyle: "medium", timeZone: "UTC" }).format(date);
        }
    }

    const fields = [
        { name: "display_name", label: "Profile name" },
        ...profileFields.filter(({ branch }) => matchesEducation(branch, education))
    ];
    profileDetails.replaceChildren(...fields.map(({ name, label }) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const detail = document.createElement("dd");
        term.textContent = t(label);
        detail.textContent = values[name] || t("Not provided");
        row.append(term, detail);
        return row;
    }));
}

function closeProfileEditor() {
    profileForm.reset();
    profileForm.hidden = true;
    profileDetails.hidden = false;
    editProfileButton.hidden = false;
    avatarEditButton.disabled = false;
    profileError.hidden = true;
}

editProfileButton.addEventListener("click", () => {
    const { displayName, mbti } = getUserProfile(activeUser);
    const values = { ...activeUser.user_metadata, display_name: displayName, mbti };
    for (const control of profileForm.querySelectorAll("[name]")) {
        control.value = values[control.name] || "";
    }
    syncProfileEducation();
    profileDetails.hidden = true;
    editProfileButton.hidden = true;
    avatarEditButton.disabled = true;
    profileForm.hidden = false;
    profileForm.elements.display_name.focus();
});

function syncProfileEducation() {
    const education = profileForm.elements.education.value;
    profileFields.forEach(({ control, field, branch }) => {
        field.hidden = !matchesEducation(branch, education);
        control.disabled = field.hidden;
    });
}

profileForm.elements.education.addEventListener("change", syncProfileEducation);
onboardingForm.elements.education.addEventListener("change", () => renderOnboardingStep());

document.querySelector("#cancel-profile").addEventListener("click", () => {
    closeProfileEditor();
    editProfileButton.focus();
});

function renderOnboardingStep(focus = false) {
    const steps = getOnboardingSteps();
    const current = steps[onboardingStep];
    const lastStep = current?.classList.contains("avatar-step");
    onboardingSteps.forEach((step) => { step.hidden = step !== current; });
    onboardingNext.dataset.i18n = lastStep ? "Finish setup" : "Continue";
    onboardingNext.textContent = t(onboardingSaving ? "Saving profile..." : onboardingNext.dataset.i18n);
    onboardingNext.disabled = onboardingSaving;
    onboardingBack.disabled = onboardingSaving;
    onboardingBack.hidden = onboardingStep === 0;
    const totalSteps = steps.length + (onboardingForm.elements.education.value ? 0 : 1);
    document.querySelector("#onboarding-count").textContent = lastStep
        ? t("Choose your avatar · final step")
        : t("Question %step% of %total%", { step: onboardingStep + 1, total: totalSteps - 1 });
    const progress = document.querySelector("#onboarding-progress");
    progress.max = totalSteps;
    progress.value = onboardingStep + 1;
    if (focus) current?.querySelector("h1").focus();
}

function showFormError(element, message) {
    element.textContent = t(message);
    element.hidden = !message;
}

function readProfileForm(form) {
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    for (const { name, branch } of profileFields) {
        if (branch && !matchesEducation(branch, values.education)) values[name] = null;
    }
    return values;
}

function validateProfileField(control) {
    const missingText = control.required && control.type === "text" && !control.value.trim();
    const message = control.name === "university" ? "Enter your university." : "Enter your dream career.";
    control.setCustomValidity(missingText ? t(message) : "");
    return control.reportValidity();
}

async function saveAccountProfile(values) {
    const { data, error } = await getSupabaseClient().auth.updateUser({ data: values });
    if (error || !data?.user) throw new Error(t("Unable to update your profile. Please try again."));
    return data.user;
}

async function finishOnboarding() {
    if (onboardingSaving || !onboardingUserId) return;
    const userId = onboardingUserId;
    onboardingSaving = true;
    showFormError(onboardingError, "");
    renderOnboardingStep();
    try {
        const values = readProfileForm(onboardingForm);
        const user = await saveAccountProfile({ ...values, onboarding_complete: true });
        if (activeUser?.id !== userId) return;
        showWorkspace(user);
        showToast(t("Profile setup complete."));
    } catch {
        if (activeUser?.id === userId) showFormError(onboardingError, "Unable to update your profile. Please try again.");
    } finally {
        onboardingSaving = false;
        renderOnboardingStep();
    }
}

onboardingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (onboardingSaving) return;
    const step = getOnboardingSteps()[onboardingStep];
    if (step.classList.contains("avatar-step")) {
        if (!avatarOptions.has(onboardingForm.elements.avatar.value)) {
            showFormError(onboardingError, "Choose an avatar to continue.");
            step.querySelector("input").focus();
            return;
        }
        finishOnboarding();
        return;
    }
    const control = step.querySelector("input, select");
    if (!validateProfileField(control)) return;
    onboardingStep += 1;
    renderOnboardingStep(true);
});

onboardingBack.addEventListener("click", () => {
    showFormError(onboardingError, "");
    onboardingStep -= 1;
    renderOnboardingStep(true);
});
onboardingForm.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
    showFormError(onboardingError, "");
});

profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!activeUser) return;
    const button = profileForm.querySelector("[type='submit']");
    if (button.disabled) return;
    const values = readProfileForm(profileForm);
    if (!values.display_name) {
        showFormError(profileError, "Enter a profile name.");
        profileForm.elements.display_name.focus();
        return;
    }

    const userId = activeUser.id;
    showFormError(profileError, "");
    const cancel = document.querySelector("#cancel-profile");
    setButtonBusy(button, true, "Saving profile...");
    cancel.disabled = true;
    try {
        const user = await saveAccountProfile(values);
        if (activeUser?.id !== userId) return;
        activeUser = user;
        renderAccountProfile();
        loadTopMatches(user);
        if (!profileForm.hidden) {
            closeProfileEditor();
            editProfileButton.focus();
        }
        showToast(t("Profile updated. Your career matches are refreshed."));
    } catch {
        if (activeUser?.id === userId) showFormError(profileError, "Unable to update your profile. Please try again.");
    } finally {
        setButtonBusy(button, false, "Saving profile...");
        cancel.disabled = false;
    }
});

avatarEditButton.addEventListener("click", () => {
    avatarForm.reset();
    const avatar = activeUser?.user_metadata?.avatar;
    if (avatarOptions.has(avatar)) avatarForm.elements.avatar.value = avatar;
    showFormError(avatarError, "");
    avatarDialog.showModal();
});

avatarCancelButton.addEventListener("click", () => avatarDialog.close());
avatarDialog.addEventListener("cancel", (event) => {
    if (avatarCancelButton.disabled) event.preventDefault();
});

avatarForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const userId = activeUser?.id;
    const avatar = avatarForm.elements.avatar.value;
    const button = avatarForm.querySelector("[type='submit']");
    if (!userId || button.disabled || !avatarOptions.has(avatar)) return;

    showFormError(avatarError, "");
    setButtonBusy(button, true, "Saving profile...");
    avatarCancelButton.disabled = true;
    try {
        const user = await saveAccountProfile({ avatar });
        if (activeUser?.id !== userId) return;
        activeUser = user;
        renderProfileAvatars(getUserProfile(user).initials, avatar);
        avatarDialog.close();
        showToast(t("Avatar updated."));
    } catch {
        if (activeUser?.id === userId) showFormError(avatarError, "Unable to update your profile. Please try again.");
    } finally {
        setButtonBusy(button, false, "Saving profile...");
        avatarCancelButton.disabled = false;
    }
});

localizeProfileControls();

document.querySelectorAll("[data-page-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
        if (!activeUser || (link instanceof HTMLAnchorElement &&
            (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) return;
        event.preventDefault();
        if (communityPages.has(window.location.pathname.split("/")[1])) {
            window.history.pushState(null, "", "/");
            renderCommunityPage();
        }
        workspace.hidden = false;
        authShell.hidden = publicHome.hidden = true;
        document.title = `FuturiSIM | ${t("Discover your future")}`;
        if (link.dataset.pageLink === "game") openGame();
        else showPage(link.dataset.pageLink);
        if (link.dataset.pageLink === "explorer") selectCategory(null);
        if (link.dataset.pageLink === "help") document.querySelector("#help-title").focus({ preventScroll: true });
        if (link.closest("header, footer, .community-about")) window.scrollTo(0, 0);
    });
});

function formatSalary(amount) {
    if (!Number.isFinite(amount)) return t("Not listed");
    return new Intl.NumberFormat(currentLanguage === "my" ? "my-MM" : "en", {
        style: "currency",
        currency: "USD",
        currencyDisplay: "code",
        maximumFractionDigits: 0
    }).format(amount);
}

async function openMatchedCareer(button) {
    const career = matchState.matches.find(({ career }) => career.id === button?.dataset.matchCareer)?.career;
    if (!career) return;
    const userId = activeUser?.id;
    showPage("explorer");
    selectCategory(career.categoryId, career.id);
    if (explorerLoading) {
        await careerDataLoadPromise;
        if (activeUser?.id === userId && !document.querySelector("#explorer-page").hidden
            && selectedCategoryId === career.categoryId) selectCategory(career.categoryId, career.id);
    }
}

document.querySelector("#top-matches").addEventListener("click", (event) => {
    openMatchedCareer(event.target.closest("[data-match-career]"));
});
document.querySelector("#matches-retry").addEventListener("click", () => {
    if (activeUser) loadTopMatches(activeUser);
});
document.querySelector("#explore-all-careers").addEventListener("click", () => {
    showPage("explorer");
    selectCategory(null);
});
document.querySelector("#home-top-careers").addEventListener("click", (event) => {
    if (event.target.closest("[data-profile-link]")) {
        showPage("profile");
        return;
    }
    openMatchedCareer(event.target.closest("[data-match-career]"));
});
initExplorer();
renderCareers();
renderComparison();

const gamePage = document.querySelector("#game-page");
const gameError = document.querySelector("#game-error");
const gameToolbar = document.querySelector("#game-toolbar");
const gameFullscreen = document.querySelector("#game-fullscreen");
const gameStorageKeys = [
    "futurisim.tutorial", "futurisim.muted", "futurisim.language",
    "futurisim.software.desk", "futurisim.results"
];
let gameSession = null;
let requestedGameCareer = "";

function gameProgressKey(userId, key) {
    return `futurisim.game:${userId}:${key}`;
}

function renderGameResults() {
    const section = document.querySelector("#profile-game-results");
    const list = section.querySelector("ul");
    list.replaceChildren();
    section.hidden = true;
    if (!activeUser) return;

    let results;
    try {
        results = JSON.parse(localStorage.getItem(gameProgressKey(activeUser.id, "futurisim.results")));
    } catch {
        return;
    }
    if (!Array.isArray(results)) return;

    const careerNames = new Map([
        ["hospital", "Hospital"], ["software", "Software Engineering"], ["architecture", "Architecture"]
    ]);
    for (const result of results.slice().reverse()) {
        if (!result?.completed || !careerNames.has(result.career)) continue;
        const item = document.createElement("li");
        const title = document.createElement("strong");
        title.textContent = t(careerNames.get(result.career));
        const details = document.createElement("p");
        details.textContent = t("Challenges completed: %count%", { count: result.challengesCompleted });
        const skills = document.createElement("p");
        skills.textContent = Array.isArray(result.skillsExplored) ? result.skillsExplored.map(skill => t(skill)).join(", ") : "";
        const reflection = document.createElement("p");
        reflection.textContent = typeof result.reflection === "string" ? t(result.reflection) : "";
        item.append(title, details, skills, reflection);
        list.append(item);
    }
    section.hidden = !list.childElementCount;
}

function updateGameFullscreen() {
    const expanded = document.fullscreenElement === gamePage || gamePage.classList.contains("is-viewport-expanded");
    const label = t(expanded ? "Exit fullscreen" : "Enter fullscreen");
    gameFullscreen.classList.toggle("is-expanded", expanded);
    gameFullscreen.setAttribute("aria-label", label);
    gameFullscreen.title = label;
}

function exitGameFullscreen() {
    gamePage.classList.remove("is-viewport-expanded");
    if (document.fullscreenElement === gamePage) {
        return document.exitFullscreen().catch(updateGameFullscreen);
    }
    updateGameFullscreen();
}

gameFullscreen.addEventListener("click", async () => {
    if (!gameSession?.ready) return;
    if (gameFullscreen.classList.contains("is-expanded")) {
        await exitGameFullscreen();
        return;
    }

    const session = gameSession;
    if (document.fullscreenEnabled && gamePage.requestFullscreen) {
        try {
            await gamePage.requestFullscreen();
            if (gameSession !== session) await exitGameFullscreen();
            return;
        } catch {
            // Browser policy or device support can prevent native fullscreen.
        }
    }
    if (gameSession === session) {
        gamePage.classList.add("is-viewport-expanded");
        updateGameFullscreen();
    }
});

function handleGameFullscreenEscape(event) {
    if (event.key === "Escape" && gamePage.classList.contains("is-viewport-expanded")) {
        exitGameFullscreen();
    }
}

document.addEventListener("keydown", handleGameFullscreenEscape);
document.addEventListener("fullscreenchange", updateGameFullscreen);
updateGameFullscreen();

function closeGame() {
    if (!gameSession) return;
    const { frame, controller, timeout, resize, ready } = gameSession;
    gameSession = null;
    window.clearTimeout(timeout);
    controller.abort();
    resize.disconnect();
    exitGameFullscreen();
    gameToolbar.hidden = true;
    frame.remove();
    if (!ready) finishLoading();
}

function mountGame() {
    if (!activeUser || gameSession) return;
    const user = activeUser;
    const metadata = user.user_metadata || {};
    // The site's legacy email-derived display name must stay out of the game.
    const profile = {
        name: getUserProfile({ ...user, email: undefined }).displayName,
        avatarId: avatarOptions.has(metadata.avatar) ? metadata.avatar : "hoodie_boy"
    };
    for (const field of ["skin", "hair"]) {
        if (typeof metadata[field] === "string" && /^#[0-9a-f]{6}$/i.test(metadata[field])) {
            profile[field] = metadata[field];
        }
    }

    const progress = {};
    for (const key of gameStorageKeys) {
        try {
            progress[key] = JSON.parse(localStorage.getItem(gameProgressKey(user.id, key)));
        } catch {
            // Storage may be disabled or contain stale data.
        }
    }

    const frame = document.createElement("iframe");
    frame.className = "game-frame";
    frame.title = "FuturiSIM Career Adventure";
    const resize = new ResizeObserver(() => {
        frame.style.setProperty("--game-top", `${Math.max(0, frame.getBoundingClientRect().top)}px`);
    });
    const controller = new AbortController();
    const session = { frame, controller, resize, ready: false };
    gameSession = session;
    gameError.hidden = true;
    frame.inert = true;
    startLoading();

    const fail = () => {
        closeGame();
        gameError.hidden = false;
        gameError.querySelector("button").focus();
    };
    let profileSent = false;
    window.addEventListener("message", (event) => {
        if (event.origin !== location.origin || event.source !== frame.contentWindow ||
            activeUser?.id !== user.id) return;

        const data = event.data;
        if (data?.type === "futurisim:request-profile" && !profileSent) {
            profileSent = true;
            frame.contentWindow.postMessage({ type: "futurisim:profile", profile, progress, language: currentLanguage }, location.origin);
        } else if (data?.type === "futurisim:ready" && profileSent && !session.ready) {
            session.ready = true;
            window.clearTimeout(session.timeout);
            frame.inert = false;
            gameToolbar.hidden = false;
            frame.contentDocument?.addEventListener("keydown", handleGameFullscreenEscape, { signal: controller.signal });
            finishLoading();
            frame.contentDocument?.querySelector("#introEnter")?.focus({ preventScroll: true });
        } else if (data?.type === "futurisim:error" && !session.ready) {
            fail();
        } else if (data?.type === "futurisim:save" && session.ready && gameStorageKeys.includes(data.key)) {
            try {
                localStorage.setItem(gameProgressKey(user.id, data.key), JSON.stringify(data.value));
            } catch {
                showToast(t("Game progress could not be saved in this browser."), true);
            }
        }
    }, { signal: controller.signal });

    session.timeout = window.setTimeout(fail, 12000);
    const parameters = new URLSearchParams({ embedded: "1" });
    if (requestedGameCareer) parameters.set("career", requestedGameCareer);
    frame.src = `art/game/FuturiSIM_welcome.html?${parameters}`;
    gamePage.append(frame);
    resize.observe(entryHeader);
    resize.observe(gameToolbar);
}

function openGame(career = "") {
    requestedGameCareer = career;
    showPage("game");
    window.scrollTo(0, 0);
}

document.querySelectorAll("[data-open-game]").forEach((button) => button.addEventListener("click", () => openGame()));
document.querySelector("#retry-game").addEventListener("click", mountGame);

document.querySelectorAll("[data-logout]").forEach((button) => button.addEventListener("click", async () => {
    try {
        const { error } = await getSupabaseClient().auth.signOut();
        if (error) throw error;
        showAuth();
        showToast(t("You've been signed out."));
    } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to sign out. Please try again.", true);
    }
}));

const authCallbackParams = new URLSearchParams(window.location.search);
const authHashParams = new URLSearchParams(window.location.hash.slice(1));
let recoveryRedirect = authCallbackParams.has("reset-password") || authHashParams.get("type") === "recovery";
const hasRecoveryToken = authCallbackParams.has("code") || authHashParams.has("access_token");
const authError = authCallbackParams.get("error_description")
    || authCallbackParams.get("error")
    || authHashParams.get("error_description")
    || authHashParams.get("error");
let oauthDestination = "";
try {
    if (authCallbackParams.has("code") || authHashParams.has("access_token") || authError) {
        const savedDestination = sessionStorage.getItem("careerverse-oauth-destination") || "";
        if (/^(explorer|comparison|game|profile|help|[1-6])$/.test(savedDestination)) oauthDestination = savedDestination;
    }
    sessionStorage.removeItem("careerverse-oauth-destination");
} catch {
    // Callback handling does not require session storage.
}
if (authError || (recoveryRedirect && !hasRecoveryToken)) {
    const failedRecovery = recoveryRedirect;
    recoveryRedirect = false;
    window.history.replaceState(null, "", `${window.location.pathname}#login${oauthDestination ? "/" + oauthDestination : ""}`);
    showToast(failedRecovery ? t("This reset link is invalid or expired. Request a new link.") : authError, true);
}
renderGuestPage();

const minimumLoadingDuration = 2400;

let loadingFinishTimer;

function startLoading() {
    window.clearTimeout(loadingFinishTimer);
    loadingScreen.classList.remove("is-finishing");
    loadingScreen.hidden = false;
}

function finishLoading() {
    window.clearTimeout(loadingFinishTimer);
    loadingScreen.classList.add("is-finishing");
    loadingFinishTimer = window.setTimeout(() => {
        loadingScreen.hidden = true;
        careerCounselor.introduce();
    }, 400);
}

if (!communityPages.has(window.location.pathname.split("/")[1])) startLoading();

if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
        // Dashboard queries can use Auth internally. Run them after this callback returns.
        window.setTimeout(() => {
            if (event === "PASSWORD_RECOVERY" && session?.user) {
                initialSessionResolved = true;
                recoveryRedirect = true;
                recoveryUser = session.user;
                showPasswordDialog("recovery");
                finishLoading();
                return;
            }
            if (event === "INITIAL_SESSION" || event === "SIGNED_IN") initialSessionResolved = true;
            if (["INITIAL_SESSION", "SIGNED_IN"].includes(event) && session?.user) {
                if (recoveryRedirect) return;
                if (activeUser?.id !== session.user.id) {
                    showWorkspace(session.user);
                }
            } else if (event === "INITIAL_SESSION" || event === "SIGNED_OUT") {
                showAuth();
            }
        }, 0);
    });
}

if (supabaseClient) {
    supabaseClient.auth.initialize()
        .then(({ error }) => {
            if (error && recoveryRedirect) {
                recoveryRedirect = false;
                window.history.replaceState(null, "", "/#login");
                showGuestLogin();
                showToast(t("This reset link is invalid or expired. Request a new link."), true);
            } else if (error && !authError) showToast(error.message, true);
        })
        .catch((error) => {
            showToast(error instanceof Error ? error.message : "Unable to check your sign-in. Please try again.", true);
        });
} else {
    showAuth();
}

window.setTimeout(() => {
    if (!gameSession) finishLoading();
    if (!initialSessionResolved) showAuth();
}, minimumLoadingDuration);
