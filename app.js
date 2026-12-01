const SUPABASE_URL = "https://cqlqycjmoiuwtdmezprn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNxbHF5Y2ptb2l1d3RkbWV6cHJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NjQ0MjMsImV4cCI6MjExMTM0MDQyM30.s0eHZ3b5kjFn_pP6fYi1EZYmMTG341zXmWmSDYWaOhE";

const supabaseClient = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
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
const gameDialog = document.querySelector("#game-dialog");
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
        salary: {
            "United States": { entry: 68000, senior: 145000 },
            Canada: { entry: 58000, senior: 116000 }
        }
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
        salary: {
            "United States": { entry: 78000, senior: 172000 },
            Canada: { entry: 65000, senior: 138000 }
        }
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
        salary: {
            "United States": { entry: 65000, senior: 138000 },
            Canada: { entry: 55000, senior: 110000 }
        }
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
        salary: {
            "United States": { entry: 51000, senior: 108000 },
            Canada: { entry: 48000, senior: 96000 }
        }
    }
];

const fallbackMatchOrders = {
    analysts: ["software-engineer", "product-designer", "ux-researcher"],
    diplomats: ["ux-researcher", "product-designer", "environmental-scientist"],
    sentinels: ["software-engineer", "environmental-scientist", "ux-researcher"],
    explorers: ["product-designer", "software-engineer", "environmental-scientist"]
};
const mbtiGroups = {
    INTJ: "analysts", INTP: "analysts", ENTJ: "analysts", ENTP: "analysts",
    INFJ: "diplomats", INFP: "diplomats", ENFJ: "diplomats", ENFP: "diplomats",
    ISTJ: "sentinels", ISFJ: "sentinels", ESTJ: "sentinels", ESFJ: "sentinels",
    ISTP: "explorers", ISFP: "explorers", ESTP: "explorers", ESFP: "explorers"
};
const defaultRegions = [
    { name: "United States", currency: "USD" },
    { name: "Canada", currency: "CAD" }
];
let careers = fallbackCareers;
let careerRegions = defaultRegions;
let mbtiTypes = [];
let mbtiDataError = "";
let careerDataState = "loading";
let careerDataError = "";
let careerDataUserId = null;
let careerDataLoadPromise = null;
let activeUser = null;
let matchRequestId = 0;
let initialSessionResolved = !supabaseClient;
let currentLanguage = "en";

const burmeseTranslations = {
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
    "Engineering & Skilled Trades": "အင်ဂျင်နီယာနှင့် ကျွမ်းကျင်လုပ်ငန်းများ",
    "Design, build, and improve the systems our world runs on.": "နေ့စဉ်ဘဝမှာ အသုံးပြုတဲ့ စနစ်တွေကို ဒီဇိုင်းဆွဲပါ၊ တည်ဆောက်ပါ၊ ပိုကောင်းအောင် ပြုလုပ်ပါ။",
    "Education, Policy & Society": "ပညာရေး၊ မူဝါဒနှင့် လူ့အဖွဲ့အစည်း",
    "Teach, inform, and help communities make decisions.": "သင်ကြားပေးပါ၊ အသိပညာ မျှဝေပါ၊ လူမှုအသိုင်းအဝိုင်းတွေ ဆုံးဖြတ်ချက် ချမှတ်ရာမှာ ကူညီပါ။",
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
    "Where do you live?": "သင် ဘယ်နိုင်ငံမှာ နေထိုင်ပါသလဲ။",
    "Country of residence": "နေထိုင်သည့် နိုင်ငံ",
    "Select a country": "နိုင်ငံ ရွေးပါ",
    "What’s your dream destination or country?": "သင် သွားချင်တဲ့ နေရာ ဒါမှမဟုတ် နိုင်ငံက ဘယ်မှာလဲ။",
    "Dream destination or country": "သွားချင်သည့် နေရာ သို့မဟုတ် နိုင်ငံ",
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
    "Mapping your future": "သင့်အနာဂတ်ကို ပုံဖော်နေသည်",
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
    "Use Job Explorer to browse careers, Compare to view them side by side, or your profile to update your MBTI.": "အလုပ်အကိုင်များကို ရှာဖွေနိုင်သည်၊ ယှဉ်တွဲနှိုင်းယှဉ်နိုင်သည်၊ သို့မဟုတ် ပရိုဖိုင်တွင် MBTI ကို ပြင်ဆင်နိုင်သည်။",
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
    Region: "ဒေသ",
    "Salary region": "လစာဒေသ",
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
    "Only careers with salary data": "လစာအချက်အလက်ရှိသည့် အလုပ်များသာ",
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
    "Compare up to three careers across categories and countries.": "ကဏ္ဍနှင့် နိုင်ငံ မတူသော အလုပ်အကိုင် သုံးခုအထိ နှိုင်းယှဉ်ပါ။",
    "Find a career": "အလုပ်အကိုင် ရှာရန်",
    "Choose a career": "အလုပ်အကိုင် ရွေးရန်",
    "Country for %career%": "%career% အတွက် နိုင်ငံ",
    Country: "နိုင်ငံ",
    "Add careers from the Explorer or the menu above.": "အလုပ်အကိုင် ရှာဖွေမှု သို့မဟုတ် အပေါ်ရှိ မီနူးမှ အလုပ်အကိုင်များ ထည့်ပါ။",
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
    "Highest income · %region%": "အမြင့်ဆုံးဝင်ငွေ · %region%",
    "A helpful way to choose": "ရွေးချယ်ရာတွင် အထောက်အကူပြုမည့် အချက်",
    "%career% has the higher listed maximum income in %region%.": "%region% တွင် ဖော်ပြထားသော အမြင့်ဆုံးဝင်ငွေသည် %career% က ပိုများသည်။",
    "Think about the day-to-day work and skills you enjoy, too—salary is only one part of a good fit.": "နေ့စဉ်လုပ်ငန်းတာဝန်များနှင့် သင်နှစ်သက်သော ကျွမ်းကျင်မှုများကိုလည်း စဉ်းစားပါ—လစာသည် ကိုက်ညီမှု၏ အစိတ်အပိုင်းတစ်ခုသာ ဖြစ်သည်။",
    "Creating account...": "အကောင့်ဖွင့်နေသည်...",
    "Logging in...": "ဝင်ရောက်နေသည်...",
    "Connecting to Google...": "Google နှင့် ချိတ်ဆက်နေသည်...",
    Updating: "ပြင်ဆင်နေသည်...",
    "Your account and FuturiSIM profile are ready.": "သင့်အကောင့်နှင့် FuturiSIM ပရိုဖိုင် အဆင်သင့်ဖြစ်ပါပြီ။",
    "Check your inbox and spam folder for the verification link.": "အတည်ပြုလင့်ခ်အတွက် ဝင်စာပုံးနှင့် spam ဖိုင်တွဲကို စစ်ဆေးပါ။",
    "Verify your email before logging in. You can request a new link below.": "မဝင်ရောက်မီ အီးမေးလ်ကို အတည်ပြုပါ။ အောက်တွင် လင့်ခ်အသစ် တောင်းနိုင်ပါသည်။",
    "Resend verification email": "အတည်ပြုအီးမေးလ် ပြန်ပို့ရန်",
    "Requesting email...": "အီးမေးလ် တောင်းနေပါသည်...",
    "If this address has a pending signup, check your inbox and spam folder for a new link.": "ဤလိပ်စာဖြင့် စာရင်းသွင်းထားပြီး အတည်ပြုရန် ကျန်သေးပါက လင့်ခ်အသစ်အတွက် ဝင်စာပုံးနှင့် spam ဖိုင်တွဲကို စစ်ဆေးပါ။",
    "Too many verification emails were requested. Wait before trying again.": "အတည်ပြုအီးမေးလ် အကြိမ်များစွာ တောင်းထားပါသည်။ ခဏစောင့်ပြီး ထပ်စမ်းပါ။",
    "The email service cannot send verification links to this address.": "အီးမေးလ်ဝန်ဆောင်မှုက ဤလိပ်စာသို့ အတည်ပြုလင့်ခ် မပို့နိုင်ပါ။",
    "Unable to request a verification email. Please try again.": "အတည်ပြုအီးမေးလ် မတောင်းနိုင်ပါ။ ထပ်စမ်းပါ။",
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
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
        element.setAttribute("aria-label", t(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-language-switch]").forEach((toggle) => {
        toggle.setAttribute("aria-checked", String(currentLanguage === "my"));
    });

    applyTheme(document.documentElement.dataset.theme);
    updateRegionOptions();
    localizeProfileControls();
    if (activeUser) renderAccountProfile();
    if (onboardingUserId) renderOnboardingStep();
    document.title = workspace.hidden
        ? `${t("Welcome")} | FuturiSIM`
        : `FuturiSIM | ${t("Discover your future")}`;
    if (onboardingUserId) document.title = `${t("Profile setup")} | FuturiSIM`;
    if (!activeUser) renderGuestPage();
    renderCareers();
    if (activeUser && !onboardingUserId) loadTopMatches(activeUser);
    renderComparison();
}

document.querySelectorAll("[data-language-switch]").forEach((toggle) => {
    toggle.addEventListener("click", () => applyLanguage(currentLanguage === "en" ? "my" : "en"));
});

function applyTheme(theme) {
    const normalizedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = normalizedTheme;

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
    const salary = {};

    salaryRows.forEach((salaryRow) => {
        const country = getRelation(salaryRow.countries);
        if (!country.country_name) return;
        const usesMMK = country.currency_code === "MMK";
        const asAmount = (value) => value === null || value === undefined || value === "" ? null : Number(value);
        salary[country.country_name] = {
            entry: asAmount(usesMMK ? salaryRow.low_range_mmk ?? salaryRow.low_range_salary : salaryRow.low_range_salary),
            senior: asAmount(usesMMK ? salaryRow.high_range_mmk ?? salaryRow.high_range_salary : salaryRow.high_range_salary),
            currency: country.currency_code || "USD"
        };
    });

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

function updateRegionOptions() {
    const regionSelect = document.querySelector("#salary-region");
    const previousRegion = regionSelect.value;
    const regions = careerRegions.length ? careerRegions : defaultRegions;
    const regionNames = {
        "United States": t("United States"),
        Canada: t("Canada"),
        Myanmar: t("Myanmar")
    };
    regionSelect.innerHTML = regions.map((region) =>
        `<option value="${escapeHTML(region.name)}">${escapeHTML(regionNames[region.name] || region.name)} · ${escapeHTML(region.currency)}</option>`
    ).join("");
    regionSelect.value = regions.some((region) => region.name === previousRegion)
        ? previousRegion
        : regions[0].name;
}

function localizedRegionName(region) {
    const regionNames = {
        "United States": t("United States"),
        Canada: t("Canada"),
        Myanmar: t("Myanmar")
    };
    return regionNames[region] || region;
}

const CAREER_SELECT = "id,category_id,career_name,education_path,categories(id,name),career_salaries(low_range_salary,high_range_salary,low_range_mmk,high_range_mmk,countries(id,country_name,currency_code,mmk_per_unit))";

async function loadCareerData(userId) {
    if (!supabaseClient) {
        throw new Error("Supabase is unavailable.");
    }

    const careerQuery = supabaseClient.from("careers")
        .select(CAREER_SELECT)
        .order("career_name");
    const mbtiQuery = supabaseClient.from("mbti_types").select("id,code,title");
    const categoriesQuery = supabaseClient.from("categories").select("id,name").order("id");
    const [{ data: careerRows, error: careerError }, { data: typeRows, error: typeError }, { data: categoryRows }] =
        await Promise.all([careerQuery, mbtiQuery, categoriesQuery]);
    if (userId !== careerDataUserId) return;

    if (typeError) {
        mbtiDataError = typeError.message;
    } else {
        mbtiTypes = typeRows || [];
    }

    if (careerError) {
        careerDataState = "error";
        careerDataError = careerError.message;
        careers = fallbackCareers;
        careerRegions = defaultRegions;
    } else if (careerRows?.length) {
        careers = careerRows.map(normalizeCareer);
        const regions = new Map();
        careerRows.forEach((career) => {
            (career.career_salaries || []).forEach((salary) => {
                const country = getRelation(salary.countries);
                if (country.country_name) {
                    regions.set(country.country_name, {
                        name: country.country_name,
                        currency: country.currency_code || "USD",
                        mmkRate: country.mmk_per_unit == null ? null : Number(country.mmk_per_unit)
                    });
                }
            });
        });
        careerRegions = [...regions.values()];
        careerDataState = "ready";
    } else {
        careers = fallbackCareers;
        careerRegions = defaultRegions;
        careerDataState = "empty";
    }

    // If the standalone category query is unavailable, use the embedded relations or sample groups.
    careerCategories = categoryRows?.length
        ? categoryRows.map(({ id, name }) => ({ id: String(id), name }))
        : categoriesFromCareers(careers);
    updateRegionOptions();
    renderCareers();
    renderComparison();
    if (activeUser) loadTopMatches(activeUser);
}

function loadCareerDataForUser(user) {
    if (!user?.id || !supabaseClient) return;
    if (careerDataUserId === user.id) return careerDataLoadPromise;

    careerDataUserId = user.id;
    careerDataState = "loading";
    careerDataError = "";
    mbtiDataError = "";
    careerDataLoadPromise = loadCareerData(user.id).catch((error) => {
        if (careerDataUserId !== user.id) return;
        careerDataState = "error";
        careerDataError = error instanceof Error ? error.message : "Unable to connect to the career database.";
        careers = fallbackCareers;
        careerRegions = defaultRegions;
        careerCategories = categoriesFromCareers(fallbackCareers);
        updateRegionOptions();
        renderCareers();
        renderComparison();
        if (activeUser) loadTopMatches(activeUser);
    });
    return careerDataLoadPromise;
}

function showAuth() {
    if (activeUser) oauthDestination = "";
    activeUser = null;
    matchRequestId += 1;
    careerDataUserId = null;
    careerDataLoadPromise = null;
    careers = fallbackCareers;
    careerRegions = defaultRegions;
    mbtiTypes = [];
    mbtiDataError = "";
    careerDataState = "loading";
    careerDataError = "";
    careerCategories = [];
    selectedCategoryId = null;
    document.querySelector("#career-grid").replaceChildren();
    restoreComparison(null);
    updateRegionOptions();
    renderCareers();
    renderComparison();
    onboardingUserId = null;
    onboardingForm.reset();
    closeProfileEditor();
    renderProfileDetails();
    renderTopMatches([], t("Choose your MBTI type to see career suggestions."));
    workspace.hidden = true;
    renderGuestPage();
}

function showWorkspace(user) {
    if (activeUser?.id !== user.id) restoreComparison(user.id);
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
            onboardingStep = 0;
            showFormError(onboardingError, "");
        }
        updateHeader(true);
        showPage("onboarding");
        renderOnboardingStep(starting);
        document.title = `${t("Profile setup")} | FuturiSIM`;
        return;
    }

    const finishedSetup = onboardingUserId === user.id;
    onboardingUserId = null;
    onboardingForm.reset();
    renderAccountProfile();
    openWorkspaceDestination(finishedSetup);
}

function renderAccountProfile() {
    const { displayName, mbti, initials } = getUserProfile(activeUser);
    document.querySelector("#topbar-avatar").textContent = initials;
    document.querySelector("#home-profile-avatar").textContent = initials;
    document.querySelector("#home-profile-name").textContent = displayName;
    document.querySelector("#home-profile-mbti").textContent = mbti
        ? t("MBTI · %mbti%", { mbti })
        : t("MBTI not set");
    document.querySelector("#home-top-careers-heading").textContent = mbti
        ? t("3 most compatible careers for %mbti%", { mbti })
        : t("Your 3 most compatible careers");
    renderProfileDetails();
    document.querySelector("#matches-summary").textContent = mbti
        ? t("Based on your %mbti% personality type.", { mbti })
        : t("Choose your MBTI type to see career suggestions.");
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
    showPage(destination === "comparison" ? "comparison" : finishedSetup && !destination ? "profile" : "home");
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
    entryHeader.querySelectorAll("[data-guest-only]").forEach((link) => { link.hidden = signedIn; });
    entryHeader.querySelectorAll("[data-member-only]").forEach((link) => {
        link.hidden = !signedIn || (Boolean(onboardingUserId) && link.id !== "logout-button");
    });
    entryHeader.querySelector(".entry-links").hidden = Boolean(onboardingUserId);
}

function showPage(pageName) {
    if (onboardingUserId) pageName = "onboarding";
    closeProfileEditor();
    document.querySelectorAll(".page-view").forEach((page) => {
        const isCurrent = page.id === `${pageName}-page`;
        page.hidden = !isCurrent;
        page.classList.toggle("active", isCurrent);
    });
    entryHeader.querySelectorAll(".entry-links [data-page-link], .profile-shortcut").forEach((link) => {
        const isCurrent = link.dataset.pageLink === pageName;
        if (isCurrent) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    renderComparisonTray(getComparisonCareers());
}

function getStarterMatches(mbti) {
    const group = mbtiGroups[mbti] || "analysts";
    const preferredSlugs = fallbackMatchOrders[group];
    const ordered = preferredSlugs.map((slug) =>
        careers.find((career) => career.slug === slug)
        || fallbackCareers.find((career) => career.slug === slug)
    ).filter(Boolean);
    const unique = [...new Map([...ordered, ...careers].map((career) => [career.slug, career])).values()];
    return unique.slice(0, 3).map((career, index) => ({
        career,
        rank: index + 1,
        reason: ""
    }));
}

function renderTopMatches(matches, status) {
    const matchContainer = document.querySelector("#top-matches");
    const matchStatus = document.querySelector("#matches-summary");
    const homeMatchList = document.querySelector("#home-top-careers");
    matchStatus.textContent = status;
    if (!matches.length) {
        matchContainer.innerHTML = `<p class="match-state">${escapeHTML(t("Choose an MBTI type above to see your career matches."))}</p>`;
        homeMatchList.innerHTML = `<li class="home-match-empty"><span>${escapeHTML(t("No matches yet"))}</span><button type="button" class="text-action" data-profile-link>${escapeHTML(t("Set up your profile →"))}</button></li>`;
        return;
    }

    homeMatchList.innerHTML = matches.slice(0, 3).map(({ career, rank }, index) => `
        <li>
            <span class="home-match-rank">${escapeHTML(String(rank || index + 1).padStart(2, "0"))}</span>
            <button type="button" class="home-match-career" data-match-career="${escapeHTML(career.id)}">${escapeHTML(career.name)}</button>
        </li>`).join("");
    matchContainer.innerHTML = matches.map(({ career, rank, reason }) => `
        <article class="match-card">
            <div class="match-card-top"><span class="match-rank">0${rank}</span><span class="career-category">${escapeHTML(career.category)}</span></div>
            <h3>${escapeHTML(career.name)}</h3>
            <p>${escapeHTML(reason || career.description || career.path || t("Explore this career and see how it fits your interests."))}</p>
            <button type="button" class="text-action" data-match-career="${escapeHTML(career.id)}">${escapeHTML(t("Explore this career →"))}</button>
        </article>`).join("");
}

async function loadTopMatches(user) {
    const requestId = ++matchRequestId;
    const mbti = String(user.user_metadata?.mbti || "").toUpperCase();
    if (!mbti) {
        renderTopMatches([], t("Add your MBTI type to discover career suggestions."));
        return;
    }

    const mbtiType = mbtiTypes.find((type) => String(type.code || "").toUpperCase() === mbti);
    if (mbtiDataError) {
        const starterMatches = getStarterMatches(mbti);
        renderTopMatches(starterMatches, t("Could not load MBTI data: %error% Showing starter suggestions.", { error: mbtiDataError }));
        return;
    }

    if (supabaseClient && mbtiType) {
        const { data, error } = await supabaseClient.from("mbti_career_matches")
            .select(`match_rank,match_reason,careers!inner(${CAREER_SELECT})`)
            .eq("mbti_id", mbtiType.id)
            .order("match_rank", { ascending: true })
            .limit(3);
        if (requestId !== matchRequestId) return;
        if (error) {
            const starterMatches = getStarterMatches(mbti);
            renderTopMatches(starterMatches, t("Database unavailable: %error% Showing starter suggestions for %mbti%.", { error: error.message, mbti }));
            return;
        }
        if (data?.length) {
            const matches = data.map((match, index) => ({
                career: normalizeCareer(getRelation(match.careers)),
                rank: match.match_rank || index + 1,
                reason: match.match_reason || ""
            }));
            renderTopMatches(matches, t("Top matches ranked for your %mbti% profile.", { mbti }));
            return;
        }
    }

    const starterMatches = getStarterMatches(mbti);
    const starterStatus = careerDataState === "loading"
        ? t("Connecting to career data. Showing starter suggestions for %mbti% in the meantime.", { mbti })
        : t("No ranked matches are visible for %mbti%. Check mbti_types and mbti_career_matches data and their RLS SELECT policies. Showing starter suggestions.", { mbti });
    renderTopMatches(starterMatches, starterStatus);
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
        destination: /^(explorer|comparison|game|[1-6])$/.test(destination) ? destination : ""
    };
}

function renderGuestPage(focusHeading = false) {
    if (activeUser) return;
    const { page, destination } = guestRoute();
    const onHome = page === "home";
    const onLogin = page === "login";
    const view = onLogin ? loginView : signupView;
    updateHeader(false);
    publicHome.hidden = !onHome;
    authShell.hidden = onHome;
    signupView.hidden = onLogin;
    loginView.hidden = !onLogin;
    const homeLink = entryHeader.querySelector("#entry-home-link");
    if (onHome) homeLink.setAttribute("aria-current", "page");
    else homeLink.removeAttribute("aria-current");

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

document.querySelectorAll("[data-entry-motion]").forEach((button) => {
    button.addEventListener("click", () => {
        const paused = button.parentElement.classList.toggle("motion-paused");
        button.setAttribute("aria-pressed", String(paused));
        button.textContent = t(paused ? "Resume animation" : "Pause animation");
    });
});

const signupPassword = document.querySelector("#signup-password");
const signupPasswordRules = [...document.querySelectorAll("[data-password-rule]")];

function updateSignupPasswordRules() {
    const password = signupPassword.value;
    const checks = {
        length: [...password].length >= 8,
        uppercase: /\p{Lu}/u.test(password),
        number: /\p{Nd}/u.test(password)
    };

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
const resendConfirmation = document.querySelector("#resend-confirmation");
const confirmationStatus = document.querySelector("#confirmation-status");
const emailDeliveryErrors = {
    email_address_not_authorized: "The email service cannot send verification links to this address.",
    over_email_send_rate_limit: "Too many verification emails were requested. Wait before trying again."
};

function showConfirmationStatus(message) {
    confirmationStatus.dataset.i18n = message;
    confirmationStatus.textContent = t(message);
    confirmationStatus.hidden = !message;
}

loginEmail.addEventListener("input", () => showConfirmationStatus(""));

resendConfirmation.addEventListener("click", async () => {
    if (!loginEmail.reportValidity()) return;

    const email = loginEmail.value.trim();
    showConfirmationStatus("");
    setButtonBusy(resendConfirmation, true, "Requesting email...");
    try {
        const { error } = await getSupabaseClient().auth.resend({
            type: "signup",
            email
        });
        if (error) throw error;
        if (loginEmail.value.trim() === email) {
            showConfirmationStatus("If this address has a pending signup, check your inbox and spam folder for a new link.");
        }
    } catch (error) {
        if (loginEmail.value.trim() === email) {
            showConfirmationStatus(emailDeliveryErrors[error?.code] || "Unable to request a verification email. Please try again.");
        }
    } finally {
        setButtonBusy(resendConfirmation, false, "Requesting email...");
    }
});

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!updateSignupPasswordRules()) {
        showToast(t("Meet all three password requirements."), true);
        signupPassword.focus();
        return;
    }
    if (!signupForm.reportValidity()) return;

    const formData = new FormData(signupForm);
    const submitButton = signupForm.querySelector(".submit");
    setButtonBusy(submitButton, true, "Creating account...");
    toast.classList.remove("show", "error");

    try {
        const { data, error } = await getSupabaseClient().auth.signUp({
            email: String(formData.get("email")).trim(),
            password: String(formData.get("password")),
            options: {
                data: {
                    first_name: String(formData.get("firstName")).trim(),
                    last_name: String(formData.get("lastName")).trim(),
                    onboarding_complete: false
                }
            }
        });

        if (error) throw error;

        if (data.session) {
            showWorkspace(data.user);
            showToast(t("Your account is ready. Complete your profile to continue."));
        } else {
            loginEmail.value = String(formData.get("email")).trim();
            showConfirmationStatus("Check your inbox and spam folder for the verification link.");
            const { destination } = guestRoute();
            window.location.hash = destination ? `login/${destination}` : "login";
        }
        signupForm.reset();
    } catch (error) {
        const message = emailDeliveryErrors[error?.code] || error?.message || "Unable to create your account. Please try again.";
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
        showConfirmationStatus("");
        const { data, error } = await getSupabaseClient().auth.signInWithPassword({
            email: String(formData.get("email")).trim(),
            password: String(formData.get("password"))
        });

        if (error) throw error;
        showWorkspace(data.user);
        showToast(t("You're signed in. Welcome back!"));
    } catch (error) {
        if (error?.code === "email_not_confirmed") {
            showConfirmationStatus("Verify your email before logging in. You can request a new link below.");
        } else {
            showToast(error instanceof Error ? error.message : t("Unable to log in. Please try again."), true);
        }
    } finally {
        setButtonBusy(submitButton, false, "Logging in...");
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
const onboardingSkip = document.querySelector("#onboarding-skip");
const onboardingError = document.querySelector("#onboarding-error");
const profileForm = document.querySelector("#profile-form");
const profileDetails = document.querySelector("#profile-details");
const profileError = document.querySelector("#profile-error");
const editProfileButton = document.querySelector("#edit-profile");
let onboardingStep = 0;
let onboardingUserId = null;
let onboardingSaving = false;

const countryCodes = `
    AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
    CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
    GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM
    JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP
    MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
    QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN
    TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW
`.trim().split(/\s+/);
let countryNames = new Intl.DisplayNames(["en"], { type: "region" });

const today = new Date();
onboardingForm.elements.birth_date.max = [
    today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")
].join("-");

const profileFields = onboardingSteps.map((step) => {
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
    return { name: control.name, label: step.dataset.fieldLabel };
});

function localizeProfileControls() {
    countryNames = new Intl.DisplayNames([currentLanguage, "en"], { type: "region" });
    const countries = countryCodes.map((code) => [code, countryNames.of(code)])
        .sort((a, b) => a[1].localeCompare(b[1], currentLanguage));
    document.querySelectorAll("[data-country-select]").forEach((select) => {
        const current = select.value;
        select.replaceChildren(select.options[0], ...countries.map(([code, name]) => new Option(name, code)));
        select.value = current;
    });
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
    if (countryCodes.includes(values.country)) values.country = countryNames.of(values.country);
    if (values.education) values.education = t(values.education);
    if (/^\d{4}-\d{2}-\d{2}$/.test(values.birth_date || "")) {
        const date = new Date(`${values.birth_date}T00:00:00Z`);
        if (!Number.isNaN(date.getTime())) {
            values.birth_date = new Intl.DateTimeFormat(currentLanguage, { dateStyle: "medium", timeZone: "UTC" }).format(date);
        }
    }

    const fields = [{ name: "display_name", label: "Profile name" }, ...profileFields];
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
    profileError.hidden = true;
}

editProfileButton.addEventListener("click", () => {
    const { displayName, mbti } = getUserProfile(activeUser);
    const values = { ...activeUser.user_metadata, display_name: displayName, mbti };
    for (const control of profileForm.querySelectorAll("[name]")) {
        control.value = values[control.name] || "";
    }
    profileDetails.hidden = true;
    editProfileButton.hidden = true;
    profileForm.hidden = false;
    profileForm.elements.display_name.focus();
});

document.querySelector("#cancel-profile").addEventListener("click", () => {
    closeProfileEditor();
    editProfileButton.focus();
});

function renderOnboardingStep(focus = false) {
    onboardingSteps.forEach((step, index) => { step.hidden = index !== onboardingStep; });
    const lastStep = onboardingStep === onboardingSteps.length - 1;
    onboardingNext.dataset.i18n = lastStep ? "Finish setup" : "Continue";
    onboardingNext.textContent = t(onboardingSaving ? "Saving profile..." : onboardingNext.dataset.i18n);
    onboardingNext.disabled = onboardingSaving;
    onboardingBack.disabled = onboardingSaving;
    onboardingSkip.disabled = onboardingSaving;
    onboardingBack.hidden = onboardingStep === 0;
    onboardingSkip.hidden = !lastStep;
    document.querySelector("#onboarding-count").textContent = t("Question %step% of %total%", {
        step: onboardingStep + 1, total: onboardingSteps.length
    });
    document.querySelector("#onboarding-progress").value = onboardingStep + 1;
    if (focus) onboardingSteps[onboardingStep].querySelector("h1").focus();
}

function showFormError(element, message) {
    element.textContent = t(message);
    element.hidden = !message;
}

function readProfileForm(form) {
    return Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
}

function validateProfileField(control) {
    const missingText = control.required && control.type === "text" && !control.value.trim();
    control.setCustomValidity(missingText ? t("Enter your dream career.") : "");
    return control.reportValidity();
}

async function saveAccountProfile(values) {
    const { data, error } = await getSupabaseClient().auth.updateUser({ data: values });
    if (error || !data?.user) throw new Error(t("Unable to update your profile. Please try again."));
    return data.user;
}

async function finishOnboarding(skip = false) {
    if (onboardingSaving || !onboardingUserId) return;
    const userId = onboardingUserId;
    onboardingSaving = true;
    showFormError(onboardingError, "");
    renderOnboardingStep();
    try {
        const values = readProfileForm(onboardingForm);
        if (skip) values.dream_destination = "";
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
    const control = onboardingSteps[onboardingStep].querySelector("input, select");
    if (!validateProfileField(control)) return;
    if (onboardingStep === onboardingSteps.length - 1) {
        finishOnboarding();
        return;
    }
    onboardingStep += 1;
    renderOnboardingStep(true);
});

onboardingBack.addEventListener("click", () => {
    showFormError(onboardingError, "");
    onboardingStep -= 1;
    renderOnboardingStep(true);
});
onboardingSkip.addEventListener("click", () => finishOnboarding(true));
onboardingForm.addEventListener("input", (event) => event.target.setCustomValidity(""));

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

localizeProfileControls();

document.querySelectorAll("[data-page-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
        if (!activeUser) return;
        event.preventDefault();
        if (onboardingUserId) return;
        showPage(link.dataset.pageLink);
        if (link.dataset.pageLink === "explorer") selectCategory(null);
        if (entryHeader.contains(link)) window.scrollTo(0, 0);
    });
});

function formatSalary(amount, region) {
    if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) return t("Not listed");
    const rawCurrency = careerRegions.find((item) => item.name === region)?.currency || "USD";
    const currency = /^[A-Za-z]{3}$/.test(rawCurrency) ? rawCurrency.toUpperCase() : "USD";
    return new Intl.NumberFormat(currentLanguage === "my" ? "my-MM" : "en", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
    }).format(amount);
}

function getSelectedRegion() {
    return document.querySelector("#salary-region").value;
}

function openMatchedCareer(button) {
    if (!button) return;
    const career = careers.find((item) => item.id === button.dataset.matchCareer);
    showPage("explorer");
    selectCategory(career?.categoryId || null, career?.name || "");
}

document.querySelector("#top-matches").addEventListener("click", (event) => {
    openMatchedCareer(event.target.closest("[data-match-career]"));
});
document.querySelector("#home-top-careers").addEventListener("click", (event) => {
    if (event.target.closest("[data-profile-link]")) {
        showPage("profile");
        return;
    }
    openMatchedCareer(event.target.closest("[data-match-career]"));
});
initExplorer();
updateRegionOptions();
renderCareers();
renderComparison();

function openGame() {
    if (gameDialog.open) return;
    gameDialog.showModal();
    gameDialog.querySelector("iframe").src = "career-life.html";
}

document.querySelectorAll("[data-open-game]").forEach((button) => button.addEventListener("click", openGame));
document.querySelectorAll("[data-close-game]").forEach((button) => button.addEventListener("click", () => gameDialog.close()));
gameDialog.addEventListener("close", () => {
    if (!gameDialog.open) gameDialog.querySelector("iframe").removeAttribute("src");
});
gameDialog.addEventListener("click", (event) => {
    if (event.target === gameDialog) gameDialog.close();
});

document.querySelector("#help-button").addEventListener("click", () => {
    showToast(t("Use Job Explorer to browse careers, Compare to view them side by side, or your profile to update your MBTI."));
});

document.querySelector("#logout-button").addEventListener("click", async () => {
    try {
        const { error } = await getSupabaseClient().auth.signOut();
        if (error) throw error;
        showAuth();
        showToast(t("You've been signed out."));
    } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to sign out. Please try again.", true);
    }
});

const authCallbackParams = new URLSearchParams(window.location.search);
const authHashParams = new URLSearchParams(window.location.hash.slice(1));
const authError = authCallbackParams.get("error_description")
    || authCallbackParams.get("error")
    || authHashParams.get("error_description")
    || authHashParams.get("error");
let oauthDestination = "";
try {
    if (authCallbackParams.has("code") || authHashParams.has("access_token") || authError) {
        const savedDestination = sessionStorage.getItem("careerverse-oauth-destination") || "";
        if (/^(explorer|comparison|game|[1-6])$/.test(savedDestination)) oauthDestination = savedDestination;
    }
    sessionStorage.removeItem("careerverse-oauth-destination");
} catch {
    // Callback handling does not require session storage.
}
if (authError) {
    window.history.replaceState(null, "", `${window.location.pathname}#login${oauthDestination ? "/" + oauthDestination : ""}`);
    showToast(authError, true);
}
renderGuestPage();

const loadingStartedAt = performance.now();
const minimumLoadingDuration = 2400;

function updateLoadingPercent(now) {
    const progress = Math.max(0, Math.min((now - loadingStartedAt) / minimumLoadingDuration, 0.9));
    document.querySelector("#loading-percent").textContent = `${Math.round(progress * 100)}%`;
    if (progress < 0.9) requestAnimationFrame(updateLoadingPercent);
}

function finishLoading() {
    document.querySelector("#loading-percent").textContent = "100%";
    loadingScreen.classList.add("is-finishing");
    window.setTimeout(() => {
        loadingScreen.hidden = true;
    }, 400);
}

loadingScreen.hidden = false;
requestAnimationFrame(updateLoadingPercent);

if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
        // Dashboard queries can use Auth internally. Run them after this callback returns.
        window.setTimeout(() => {
            if (event === "INITIAL_SESSION" || event === "SIGNED_IN") initialSessionResolved = true;
            if (["INITIAL_SESSION", "SIGNED_IN"].includes(event) && session?.user) {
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
            if (error && !authError) showToast(error.message, true);
        })
        .catch((error) => {
            showToast(error instanceof Error ? error.message : "Unable to check your sign-in. Please try again.", true);
        });
} else {
    showAuth();
}

window.setTimeout(() => {
    finishLoading();
    if (!initialSessionResolved) showAuth();
}, minimumLoadingDuration);
