const API_BASE = window.location.origin.includes("80") ? window.location.origin : "http://127.0.0.1:8080";

const { useState, useEffect, useRef, useMemo } = React;

// --- TRILINGUAL I18N DICTIONARY (ENGLISH, HINDI, TELUGU) ---
const I18N_TRANSLATIONS = {
  en: {
    title: "KrishiDirect",
    tagline: "Direct Farmer-to-Buyer Marketplace",
    sih_badge: "SIH26033",
    farmer_role: "Farmer",
    agent_role: "Village Agent",
    buyer_role: "Buyer / Customer",
    transporter_role: "Logistics Partner",
    login_btn: "Sign In",
    register_btn: "Register",
    logout_btn: "Sign Out",
    welcome: "Welcome",
    logged_in_as: "Logged in as",
    
    // Navigation
    nav_overview: "Dashboard Overview",
    nav_list_produce: "List New Produce",
    nav_my_crops: "My Listed Crops",
    nav_payouts: "Payouts & Escrow",
    nav_ai_engine: "AI Price Intelligence",
    nav_marketplace: "Browse Marketplace",
    nav_my_orders: "My Orders & Tracking",
    nav_savings: "Spend & Savings",
    nav_available_loads: "Available Freight Loads",
    nav_active_pickups: "Active Pickups",
    nav_in_transit: "In-Transit & Deliveries",
    nav_fleet: "Fleet Overview",
    nav_assisted_farmers: "Assisted Farmers",
    nav_onboard_farmer: "Onboard Farmer",

    // Roles
    roles: {
      farmer: "Farmer (Direct Produce Producer)",
      buyer: "User / Customer / Bulk Buyer",
      transporter: "Logistics / 3PL Transporter",
      agent: "Village CSC / FPO Agent"
    },

    // Auth
    auth_title_login: "Sign in to KrishiDirect",
    auth_title_register: "Create your Account",
    auth_subtitle: "Access your dedicated agricultural role dashboard",
    phone_label: "Mobile Phone Number",
    password_label: "Password",
    fullname_label: "Full Name",
    select_role_label: "Select Account Role",
    village_label: "Village / Mandi Location",
    state_label: "Home State",
    login_action: "Sign In",
    register_action: "Create Account",
    switch_to_reg: "Don't have an account? Register here",
    switch_to_login: "Already registered? Sign in here",
    auth_demo_hint: "Demo Password for all accounts: pass123",

    // Banner
    ministry_heading: "Direct Farmer-to-Buyer National Initiative (SIH26033)",
    ministry_sub: "Eliminating middleman layers to boost farmer income by +24.5% and reduce consumer prices by 15.4% through digital Escrow and AI pricing.",
    ai_engine_btn: "AI Price Intelligence",

    // Farmer
    voice_assistant_title: "Vernacular Voice Listing Assistant",
    voice_assistant_sub: "Speak crop details naturally in Hindi or English (e.g. 'Wheat 50 quintals 2350 rupees')",
    speak_now: "Speak Now",
    listening: "Listening...",
    listing_title: "Direct Farm Produce Listing",
    zero_commission: "Zero Middleman Commission",
    get_ai_price: "Get AI Fair Price",
    crop_name: "Crop Name",
    quantity_quintals: "Quantity (Quintals)",
    price_per_quintal: "Expected Price per Quintal (₹)",
    quality_grade: "Quality Grade",
    mandi_location: "Mandi / Village Location",
    state: "State",
    list_crop_btn: "Publish Produce Listing",
    payout_escrow_title: "Farmer Bank Payout & Escrow Status",
    active_listed_produce: "Your Active Listed Produce",

    // Buyer
    marketplace_title: "Direct Agriculture Marketplace",
    marketplace_sub: "Purchase fresh, verified farm produce directly from farmers & FPO collectives",
    search_crop: "Search Crop Name",
    grade_filter: "Quality Grade",
    location_filter: "Location / State",
    max_price: "Max Price per Quintal",
    purchase_escrow: "Purchase via Escrow",
    view_ai_forecast: "AI Forecast",
    middleman_savings: "Middleman Markup Saved",

    // Logistics
    logistics_title: "Freight Dispatch & Route-Pooling Marketplace",
    tab_available: "Available Loads",
    tab_pickups: "Active Pickups",
    tab_intransit: "In-Transit & Delivery",
    consolidated_badge: "Consolidated Freight Lot (Save 35%)",
    submit_bid: "Submit Freight Bid",
    weight_verified_check: "Weight Verified (Digital weighbridge slip confirmed)",
    packaging_intact_check: "Packaging Intact (Moisture & sealed jute bags confirmed)",
    enter_pickup_otp: "Enter 4-Digit Pickup OTP",
    verify_pickup_btn: "Verify Pickup & Set IN-TRANSIT",
    live_route_title: "Live Shipment Route Tracking",
    enter_delivery_otp: "Enter Buyer Delivery OTP",
    verify_delivery_btn: "Verify Delivery & Release Escrow",
    escrow_released: "Dual Escrow Payout Released Successfully!"
  },
  hi: {
    title: "कृषिडायरेक्ट",
    tagline: "प्रत्यक्ष किसान-से-उपभोक्ता डिजिटल प्लेटफॉर्म",
    sih_badge: "SIH26033",
    farmer_role: "किसान",
    agent_role: "ग्राम एजेंट",
    buyer_role: "खरीदार / उपभोक्ता",
    transporter_role: "लॉजिस्टिक्स पार्टनर",
    login_btn: "साइन इन",
    register_btn: "पंजीकरण",
    logout_btn: "लॉगआउट",
    welcome: "स्वागत है",
    logged_in_as: "के रूप में लॉगिन हैं",

    nav_overview: "डैशबोर्ड अवलोकन",
    nav_list_produce: "नई फसल सूचीबद्ध करें",
    nav_my_crops: "मेरी सूचीबद्ध फसलें",
    nav_payouts: "भुगतान एवं एस्क्रो",
    nav_ai_engine: "एआई मूल्य भविष्यवाणी",
    nav_marketplace: "कृषि मंडी",
    nav_my_orders: "मेरे ऑर्डर एवं ट्रैकिंग",
    nav_savings: "खर्च एवं बचत",
    nav_available_loads: "उपलब्ध माल ढुलाई",
    nav_active_pickups: "सक्रिय पिकअप",
    nav_in_transit: "परिवहन एवं डिलीवरी",
    nav_fleet: "वाहन फ्लीट",
    nav_assisted_farmers: "पंजीकृत किसान",
    nav_onboard_farmer: "नया किसान जोड़ें",

    roles: {
      farmer: "किसान (प्रत्यक्ष फसल उत्पादक)",
      buyer: "उपभोक्ता / थोक खरीदार",
      transporter: "लॉजिस्टिक्स / माल ढुलाई चालक",
      agent: "ग्राम सीएससी / एफपीओ प्रतिनिधि"
    },

    auth_title_login: "कृषिडायरेक्ट में साइन इन करें",
    auth_title_register: "नया खाता बनाएं",
    auth_subtitle: "अपने समर्पित कृषि भूमिका डैशबोर्ड तक पहुंचें",
    phone_label: "मोबाइल फोन नंबर",
    password_label: "पासवर्ड",
    fullname_label: "पूरा नाम",
    select_role_label: "खाता भूमिका चुनें",
    village_label: "गांव / मंडी स्थान",
    state_label: "गृह राज्य",
    login_action: "साइन इन करें",
    register_action: "खाता बनाएं",
    switch_to_reg: "खाता नहीं है? यहाँ पंजीकरण करें",
    switch_to_login: "पहले से पंजीकृत हैं? साइन इन करें",
    auth_demo_hint: "डेमो पासवर्ड: pass123",

    ministry_heading: "प्रत्यक्ष किसान-से-खरीदार राष्ट्रीय पहल (SIH26033)",
    ministry_sub: "बिचौलियों को हटाकर किसानों की आय +24.5% बढ़ाना और उपभोक्ताओं के लिए मूल्य 15.4% कम करना।",
    ai_engine_btn: "एआई मूल्य विश्लेषण",

    voice_assistant_title: "देशी आवाज लिस्टिंग सहायक",
    voice_assistant_sub: "हिंदी या अंग्रेजी में फसल विवरण बोलें (उदा. 'गेहूं 50 क्विंटल 2350 रुपये')",
    speak_now: "अब बोलें",
    listening: "सुन रहे हैं...",
    listing_title: "प्रत्यक्ष कृषि उपज लिस्टिंग",
    zero_commission: "शून्य बिचौलिया कमीशन",
    get_ai_price: "एआई उचित मूल्य जानें",
    crop_name: "फसल का नाम",
    quantity_quintals: "मात्रा (क्विंटल)",
    price_per_quintal: "अपेक्षित मूल्य प्रति क्विंटल (₹)",
    quality_grade: "गुणवत्ता ग्रेड",
    mandi_location: "मंडी / गांव स्थान",
    state: "राज्य",
    list_crop_btn: "उपज लिस्ट करें",
    payout_escrow_title: "किसान बैंक भुगतान एवं एस्क्रो स्थिति",
    active_listed_produce: "आपकी सक्रिय सूचीबद्ध फसलें",

    marketplace_title: "प्रत्यक्ष कृषि मंडी",
    marketplace_sub: "सत्यापित किसानों और एफपीओ से सीधे ताज़ा कृषि उत्पाद खरीदें",
    search_crop: "फसल का नाम खोजें",
    grade_filter: "गुणवत्ता ग्रेड",
    location_filter: "स्थान / राज्य",
    max_price: "अधिकतम मूल्य प्रति क्विंटल",
    purchase_escrow: "एस्क्रो द्वारा खरीदें",
    view_ai_forecast: "एआई पूर्वानुमान",
    middleman_savings: "बिचौलिया मार्जिन बचत",

    logistics_title: "माल ढुलाई एवं रूट-पूलिंग मार्केटप्लेस",
    tab_available: "उपलब्ध लोड",
    tab_pickups: "सक्रिय पिकअप",
    tab_intransit: "परिवहन एवं डिलीवरी",
    consolidated_badge: "समेकित माल ढुलाई लॉट (35% बचत)",
    submit_bid: "माल ढुलाई बोली लगाएं",
    weight_verified_check: "वजन सत्यापित (धर्मकांटा पर्ची प्रमाणित)",
    packaging_intact_check: "पैकेजिंग सुरक्षित (सील बंद बोरियां प्रमाणित)",
    enter_pickup_otp: "4-अंकीय पिकअप ओटीपी दर्ज करें",
    verify_pickup_btn: "पिकअप सत्यापित करें और रवाना करें",
    live_route_title: "लाइव शिपमेंट रूट ट्रैकिंग",
    enter_delivery_otp: "खरीदार डिलीवरी ओटीपी दर्ज करें",
    verify_delivery_btn: "डिलीवरी सत्यापित करें एवं एस्क्रो रिलीज करें",
    escrow_released: "एस्क्रो भुगतान सफलतापूर्वक बैंक में जारी किया गया!"
  },
  te: {
    title: "కృషిడైరెక్ట్",
    tagline: "రైతు నుండి వినియోగదారుడికి ప్రత్యక్ష వ్యవసాయ వేదిక",
    sih_badge: "SIH26033",
    farmer_role: "రైతు",
    agent_role: "గ్రామ ఏజెంట్",
    buyer_role: "కొనుగోలుదారు / వినియోగదారుడు",
    transporter_role: "లాజిస్టిక్స్ భాగస్వామి",
    login_btn: "సైన్ ఇన్",
    register_btn: "నమోదు చేసుకోండి",
    logout_btn: "లాగ్ అవుట్",
    welcome: "స్వాగతం",
    logged_in_as: "లాగిన్ అయ్యారు",

    nav_overview: "డాష్‌బోర్డ్ అవలోకనం",
    nav_list_produce: "కొత్త పంటను నమోదు చేయండి",
    nav_my_crops: "నా పంటల జాబితా",
    nav_payouts: "చెల్లింపులు & ఎస్క్రో",
    nav_ai_engine: "AI ధర అంచనా",
    nav_marketplace: "వ్యవసాయ మార్కెట్",
    nav_my_orders: "నా ఆర్డర్లు & ట్రాకింగ్",
    nav_savings: "ఖర్చులు & ఆదా",
    nav_available_loads: "అందుబాటులో ఉన్న లోడ్లు",
    nav_active_pickups: "యాక్టివ్ పికప్‌లు",
    nav_in_transit: "రవాణా & డెలివరీ",
    nav_fleet: "వాహనాల వివరాలు",
    nav_assisted_farmers: "సహాయం పొందిన రైతులు",
    nav_onboard_farmer: "కొత్త రైతు నమోదు",

    roles: {
      farmer: "రైతు (పంట ఉత్పత్తిదారు)",
      buyer: "వినియోగదారుడు / హోల్‌సేల్ కొనుగోలుదారు",
      transporter: "లాజిస్టిక్స్ రవాణాదారు",
      agent: "గ్రామ CSC / FPO ఏజెంట్"
    },

    auth_title_login: "కృషిడైరెక్ట్‌కు సైన్ ఇన్ చేయండి",
    auth_title_register: "కొత్త ఖాతాను సృష్టించండి",
    auth_subtitle: "మీ సంబంధిత పాత్ర డాష్‌బోర్డ్‌ను యాక్సెస్ చేయండి",
    phone_label: "మొబైల్ ఫోన్ నంబర్",
    password_label: "పాస్‌వర్డ్",
    fullname_label: "పూర్తి పేరు",
    select_role_label: "ఖాతా పాత్రను ఎంచుకోండి",
    village_label: "గ్రామం / మార్కెట్ ప్రదేశం",
    state_label: "రాష్ట్రం",
    login_action: "సైన్ ఇన్ చేయండి",
    register_action: "ఖాతా తెరవండి",
    switch_to_reg: "ఖాతా లేదా? ఇక్కడ నమోదు చేసుకోండి",
    switch_to_login: "ఇప్పటికే ఖాతా ఉందా? సైన్ ఇన్ చేయండి",
    auth_demo_hint: "డెమో పాస్‌వర్డ్: pass123",

    ministry_heading: "ప్రత్యక్ష రైతు-వినియోగదారు జాతీయ కార్యక్రమం (SIH26033)",
    ministry_sub: "మధ్యవర్తులను తొలగించి రైతు ఆదాయాన్ని +24.5% పెంచడం మరియు ధరలను 15.4% తగ్గించడం.",
    ai_engine_btn: "AI ధర విశ్లేషణ",

    voice_assistant_title: "వాయిస్ లిస్టింగ్ అసిస్టెంట్",
    voice_assistant_sub: "మీ పంట వివరాలను వాయిస్ ద్వారా నమోదు చేయండి (ఉదా: 'గోధుమలు 50 క్వింటాళ్లు 2350 రూపాయలు')",
    speak_now: "ఇప్పుడు మాట్లాడండి",
    listening: "వింటోంది...",
    listing_title: "పంట విక్రయ నమోదు",
    zero_commission: "జీరో కమిషన్",
    get_ai_price: "AI సరసమైన ధర పొందండి",
    crop_name: "పంట పేరు",
    quantity_quintals: "పరిమాణం (క్వింటాళ్లు)",
    price_per_quintal: "క్వింటాలుకు ఆశించిన ధర (₹)",
    quality_grade: "నాణ్యత గ్రేడ్",
    mandi_location: "గ్రామం / మార్కెట్ స్థానం",
    state: "రాష్ట్రం",
    list_crop_btn: "పంటను నమోదు చేయండి",
    payout_escrow_title: "రైతు బ్యాంక్ చెల్లింపు & ఎస్క్రో స్థితి",
    active_listed_produce: "మీ యాక్టివ్ పంటల జాబితా",

    marketplace_title: "ప్రత్యక్ష వ్యవసాయ మార్కెట్",
    marketplace_sub: "రైతుల నుండి నేరుగా తాజా వ్యవసాయ ఉత్పత్తులను కొనండి",
    search_crop: "పంట పేరు శోధించండి",
    grade_filter: "నాణ్యత గ్రేడ్",
    location_filter: "ప్రదేశం / రాష్ట్రం",
    max_price: "గరిష్ట ధర (క్వింటాలుకు)",
    purchase_escrow: "ఎస్క్రో ద్వారా కొనుగోలు",
    view_ai_forecast: "AI అంచనా",
    middleman_savings: "ఆదా చేసిన మధ్యవర్తి కమీషన్",

    logistics_title: "రవాణా & రూట్ పూలింగ్ మార్కెట్‌ప్లేస్",
    tab_available: "అందుబాటులో ఉన్న లోడ్లు",
    tab_pickups: "యాక్టివ్ పికప్‌లు",
    tab_intransit: "రవాణా & డెలివరీ",
    consolidated_badge: "పూలింగ్ లోడ్ (35% ఆదా)",
    submit_bid: "రవాణా బిడ్ సమర్పించండి",
    weight_verified_check: "తూకం ధృవీకరించబడింది",
    packaging_intact_check: "ప్యాకేజింగ్ భద్రంగా ఉంది",
    enter_pickup_otp: "4-అంకెల పికప్ OTP నమోదు చేయండి",
    verify_pickup_btn: "పికప్ ధృవీకరించి రవాణా ప్రారంభించండి",
    live_route_title: "లైవ్ షిప్‌మెంట్ ట్రాకింగ్",
    enter_delivery_otp: "వినియోగదారు డెలివరీ OTP నమోదు చేయండి",
    verify_delivery_btn: "డెలివరీ ధృవీకరించి ఎస్క్రో విడుదల చేయండి",
    escrow_released: "రైతు మరియు రవాణాదారుకు ఎస్క్రో చెల్లింపు విడుదలైంది!"
  }
};

// --- AUTH MODAL ---
function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = "login", t, defaultRole = "farmer" }) {
  const [mode, setMode] = useState(initialMode);
  const [phone, setPhone] = useState("9876543210");
  const [password, setPassword] = useState("pass123");
  const [name, setName] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [village, setVillage] = useState("Khanna");
  const [state, setState] = useState("Punjab");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setRole(defaultRole || "farmer");
    setError("");
    setSuccess("");
  }, [initialMode, isOpen, defaultRole]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? `${API_BASE}/api/auth/login` : `${API_BASE}/api/auth/register`;
      const body = mode === "login"
        ? { phone, password }
        : { name, phone, password, role, village, state, language_pref: "en" };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (res.ok && data.status === "success") {
        setSuccess(data.message || "Authentication successful!");
        setTimeout(() => {
          onAuthSuccess(data.user, data.access_token);
          onClose();
        }, 600);
      } else {
        setError(data.detail || "Authentication failed. Please check your credentials.");
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Please make sure backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="clean-modal max-w-md w-full p-6 sm:p-8 space-y-6 animate-fadeIn">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/krishi_logo.jpg" 
              alt="KrishiDirect" 
              className="w-12 h-12 object-contain rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm"
            />
            <div>
              <h3 className="font-heading text-xl font-bold text-slate-900">
                {mode === "login" ? t.auth_title_login : t.auth_title_register}
              </h3>
              <p className="text-xs text-slate-500">{t.auth_subtitle}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <i data-lucide="x" className="w-5 h-5"></i>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            className={`flex-1 py-2 rounded-lg transition-all ${mode === "login" ? "bg-white text-emerald-700 shadow-sm font-bold" : "hover:text-slate-900"}`}
          >
            {t.login_action}
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(""); }}
            className={`flex-1 py-2 rounded-lg transition-all ${mode === "register" ? "bg-white text-emerald-700 shadow-sm font-bold" : "hover:text-slate-900"}`}
          >
            {t.register_action}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <i data-lucide="alert-circle" className="w-4 h-4 shrink-0 text-red-600"></i>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <i data-lucide="check-circle" className="w-4 h-4 shrink-0 text-emerald-600"></i>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === "register" && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.fullname_label}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.select_role_label}</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="farmer">🌾 {t.roles.farmer}</option>
                  <option value="buyer">🛒 {t.roles.buyer}</option>
                  <option value="transporter">🚚 {t.roles.transporter}</option>
                  <option value="agent">🏢 {t.roles.agent}</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block font-medium text-slate-700 mb-1.5">{t.phone_label}</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-slate-400 font-mono text-sm">+91</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1.5">{t.password_label}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          {mode === "register" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.village_label}</label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Khanna"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.state_label}</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="Punjab">Punjab</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Haryana">Haryana</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Delhi">Delhi</option>
                </select>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              {mode === "login" ? t.login_action : t.register_action}
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-[11px] text-slate-500 font-medium">{t.auth_demo_hint}</p>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- VERNACULAR VOICE INPUT COMPONENT ---
function VoiceInputComponent({ onTranscriptParsed, t }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("hi-IN");
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        const text = Array.from(event.results).map(r => r[0].transcript).join("");
        setTranscript(text);
        parseVoiceInput(text);
      };
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (err) => {
        console.error("Speech Recognition Error:", err);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Web Speech API is not supported in this browser. Please use the quick voice demo chips below!");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const parseVoiceInput = (text) => {
    let crop = "";
    let qty = 0;
    let price = 0;
    const lower = text.toLowerCase();

    if (lower.includes("wheat") || lower.includes("gehu") || lower.includes("गेहूं")) crop = "Sharbati Wheat";
    else if (lower.includes("rice") || lower.includes("paddy") || lower.includes("chawal") || lower.includes("धान")) crop = "Sona Masoori Paddy";
    else if (lower.includes("tomato") || lower.includes("tamatar") || lower.includes("टमाटर")) crop = "Fresh Tomatoes";
    else if (lower.includes("onion") || lower.includes("pyaz") || lower.includes("प्याज")) crop = "Red Onions";
    else crop = "Sharbati Wheat";

    const numbers = text.match(/\d+/g);
    if (numbers && numbers.length >= 1) qty = parseFloat(numbers[0]);
    if (numbers && numbers.length >= 2) price = parseFloat(numbers[1]);

    onTranscriptParsed({ text, crop, quantity: qty || 50, price: price || 2300 });
  };

  const triggerMockVoiceChip = (presetText) => {
    setTranscript(presetText);
    parseVoiceInput(presetText);
  };

  return (
    <div className="clean-card p-5 border-emerald-200/80 bg-emerald-50/40 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <i data-lucide="mic" className="w-5 h-5"></i>
          </div>
          <div>
            <h4 className="font-heading font-bold text-slate-900 text-base flex items-center gap-2">
              {t.voice_assistant_title}
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300/60">
                AI Speech
              </span>
            </h4>
            <p className="text-xs text-slate-600">{t.voice_assistant_sub}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-white border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-emerald-600 shadow-sm"
          >
            <option value="hi-IN">🎙️ हिंदी (Hindi Voice)</option>
            <option value="en-IN">🎙️ English (Indian English)</option>
            <option value="te-IN">🎙️ తెలుగు (Telugu Voice)</option>
          </select>

          <button
            type="button"
            onClick={toggleListening}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
              isListening
                ? "bg-red-600 text-white animate-pulse"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            <i data-lucide={isListening ? "square" : "mic"} className="w-4 h-4"></i>
            {isListening ? t.listening : t.speak_now}
          </button>
        </div>
      </div>

      {transcript && (
        <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs text-slate-800 flex items-center gap-2">
          <span className="font-bold text-emerald-700 shrink-0">Recognized:</span>
          <span className="italic">"{transcript}"</span>
        </div>
      )}

      {/* Preset 1-Click Voice Test Chips */}
      <div className="pt-1 border-t border-emerald-100 flex items-center gap-2 flex-wrap text-xs">
        <span className="text-slate-500 text-[11px] font-medium">✨ Quick Voice Presets:</span>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("50 quintal Sharbati gehu 2350 rupaye")}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100/60 border border-slate-200 text-slate-700 text-[11px] transition-colors"
        >
          🌾 "50 quintal gehu 2350 rupaye"
        </button>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("80 quintal Sona Masoori Dhan 2250 rupees")}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100/60 border border-slate-200 text-slate-700 text-[11px] transition-colors"
        >
          🍚 "80 quintal Dhan 2250 rupees"
        </button>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("25 quintals Fresh Tomatoes 1900 rupees")}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100/60 border border-slate-200 text-slate-700 text-[11px] transition-colors"
        >
          🍅 "25 quintals Tomatoes 1900 rupees"
        </button>
      </div>
    </div>
  );
}

// --- AI PRICE PREDICTOR MODAL ---
function PricePredictorModal({ cropName, stateName, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchPricePrediction();
    }
  }, [isOpen, cropName]);

  const fetchPricePrediction = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/predict-price`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_name: cropName || "Wheat",
          state: stateName || "Punjab",
          season: "Rabi",
          quality_grade: "A",
          quantity_quintals: 50.0
        })
      });
      const data = await res.json();
      setPrediction(data);
      setLoading(false);

      setTimeout(() => {
        renderChart(data.historical_and_forecast_trend);
      }, 100);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const renderChart = (trendData) => {
    if (!chartRef.current || !trendData) return;
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");
    chartInstance.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: trendData.map(d => d.month),
        datasets: [{
          label: "Suggested Mandi Price (₹ / Quintal)",
          data: trendData.map(d => d.price),
          borderColor: "#16a34a",
          backgroundColor: "rgba(22, 163, 74, 0.08)",
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#16a34a",
          pointHoverRadius: 6,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { 
            labels: { 
              font: { family: 'Inter', size: 12 },
              color: "#334155" 
            } 
          }
        },
        scales: {
          x: { 
            ticks: { font: { family: 'Inter' }, color: "#64748b" }, 
            grid: { color: "#f1f5f9" } 
          },
          y: { 
            ticks: { font: { family: 'Inter' }, color: "#64748b" }, 
            grid: { color: "#f1f5f9" } 
          }
        }
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="clean-modal max-w-2xl w-full p-6 sm:p-7 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <i data-lucide="sparkles" className="w-5 h-5"></i>
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900">AI Price & Demand Intelligence</h3>
              <p className="text-xs text-slate-500">Scikit-Learn RandomForest Mandi Fair Price Model</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <i data-lucide="x" className="w-5 h-5"></i>
          </button>
        </div>

        {loading ? (
          <div className="py-14 text-center">
            <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-medium text-slate-600">Running AI regression on historical Mandi volumes & moisture index...</p>
          </div>
        ) : prediction ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide">Suggested Fair Price</span>
                <div className="text-2xl font-extrabold text-emerald-700 mt-1">₹{prediction.suggested_fair_price}</div>
                <span className="text-[11px] text-emerald-600 font-medium">per quintal</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Govt. MSP Baseline</span>
                <div className="text-2xl font-extrabold text-slate-800 mt-1">₹{prediction.msp_baseline}</div>
                <span className="text-[11px] text-emerald-600 font-medium">+{prediction.price_premium_vs_msp}% Above MSP</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Expected Demand</span>
                <div className="text-2xl font-extrabold text-slate-800 mt-1">{prediction.demand_sentiment}</div>
                <span className="text-[11px] text-slate-500 font-medium">Confidence: {prediction.model_confidence}%</span>
              </div>
            </div>

            <div className="clean-card p-4">
              <h5 className="font-heading font-bold text-sm text-slate-900 mb-3">6-Month Mandi Price Trend & Next-Month Forecast</h5>
              <div className="h-60 w-full">
                <canvas ref={chartRef}></canvas>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <i data-lucide="info" className="w-4 h-4 text-emerald-600"></i>
                Transparent Agricultural Algorithm Note
              </div>
              <p>
                Calculated using RandomForest trained on {prediction.crop_analyzed} harvest cycles across {prediction.state}. 
                Provides an unbiased floor price ensuring farmers bypass exploitative local cartel discounts.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ======================================================================
// 1. FARMER DASHBOARD LAYOUT & VIEWS
// ======================================================================
function FarmerDashboardLayout({ 
  currentSubPage, 
  onNavigate, 
  crops, 
  onAddCrop, 
  onOpenAIModal, 
  t, 
  currentUser 
}) {
  const [formData, setFormData] = useState({
    crop_name: "Sharbati Wheat",
    quantity_quintals: 50,
    unit_price: 2350,
    quality_grade: "A",
    location: "Khanna Mandi, Ludhiana",
    state: "Punjab",
    farmer_id: currentUser?.id || 1
  });

  const [filterCrop, setFilterCrop] = useState("");
  const [filterGrade, setFilterGrade] = useState("ALL");

  const handleVoiceData = (parsed) => {
    setFormData(prev => ({
      ...prev,
      crop_name: parsed.crop || prev.crop_name,
      quantity_quintals: parsed.quantity || prev.quantity_quintals,
      unit_price: parsed.price || prev.unit_price
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddCrop({ ...formData, farmer_id: currentUser?.id || 1 });
  };

  const filteredCrops = crops.filter(c => {
    if (filterCrop && !c.crop_name.toLowerCase().includes(filterCrop.toLowerCase())) return false;
    if (filterGrade !== "ALL" && c.quality_grade !== filterGrade) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Role Header Banner */}
      <div className="clean-card p-6 border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img 
            src="/krishi_logo.jpg" 
            alt="Farmer Portal" 
            className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-slate-900">Farmer Produce Hub</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                Direct Producer
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Welcome back, <strong className="text-slate-800">{currentUser?.name || "Ramesh Kumar"}</strong> • 0% commission direct farm-to-buyer sales
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenAIModal("Sharbati Wheat", "Punjab")}
            className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <i data-lucide="sparkles" className="w-4 h-4 text-emerald-600"></i>
            {t.get_ai_price}
          </button>
          <button
            onClick={() => onNavigate("list-produce")}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <i data-lucide="plus-circle" className="w-4 h-4"></i>
            List New Crop
          </button>
        </div>
      </div>

      {/* VIEW: OVERVIEW */}
      {currentSubPage === "overview" && (
        <div className="space-y-6">
          {/* Key KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="clean-card p-5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Total Revenue Earned</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">₹1,14,000</div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                <i data-lucide="trending-up" className="w-3.5 h-3.5"></i>
                <span>+28% vs Local Mandi Rate</span>
              </div>
            </div>

            <div className="clean-card p-5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Escrow Locked Funds</span>
              <div className="text-2xl font-extrabold text-amber-600 mt-2">₹1,16,500</div>
              <span className="mt-2 inline-block text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                Auto-releases on Buyer OTP
              </span>
            </div>

            <div className="clean-card p-5">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Active Listed Produce</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">{crops.length} Batches</div>
              <span className="mt-2 inline-block text-[11px] text-slate-500">
                100% Quality Certified
              </span>
            </div>

            <div className="clean-card p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">DBT Linked Account</span>
                <div className="text-sm font-bold text-slate-800 font-mono mt-2">SBIN000123456</div>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium w-max">
                <i data-lucide="check" className="w-3 h-3"></i> Verified Bank Payout
              </span>
            </div>
          </div>

          {/* Vernacular Voice Assist Banner */}
          <VoiceInputComponent onTranscriptParsed={handleVoiceData} t={t} />

          {/* Active Listings Preview */}
          <div className="clean-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-slate-900">Your Active Produce Listings</h3>
                <p className="text-xs text-slate-500">Live batches visible to registered buyers nationwide</p>
              </div>
              <button
                onClick={() => onNavigate("my-crops")}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                View All Batches ({crops.length}) &rarr;
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 bg-slate-50/70">
                    <th className="py-3 px-3.5 font-semibold">Crop Name</th>
                    <th className="py-3 px-3.5 font-semibold">Quantity</th>
                    <th className="py-3 px-3.5 font-semibold">Price per Quintal</th>
                    <th className="py-3 px-3.5 font-semibold">Quality Grade</th>
                    <th className="py-3 px-3.5 font-semibold">Location</th>
                    <th className="py-3 px-3.5 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {crops.slice(0, 4).map((crop) => (
                    <tr key={crop.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-3.5 font-bold text-slate-900">{crop.crop_name}</td>
                      <td className="py-3.5 px-3.5">{crop.quantity_quintals} Quintals</td>
                      <td className="py-3.5 px-3.5 font-semibold text-emerald-700">₹{crop.unit_price}</td>
                      <td className="py-3.5 px-3.5">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                          Grade {crop.quality_grade}
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5 text-slate-500">{crop.location}, {crop.state}</td>
                      <td className="py-3.5 px-3.5 text-right">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100/60 text-emerald-800 text-[11px] font-semibold">
                          Listed Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: LIST PRODUCE */}
      {currentSubPage === "list-produce" && (
        <div className="space-y-6">
          <VoiceInputComponent onTranscriptParsed={handleVoiceData} t={t} />

          <div className="clean-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between pb-4 mb-6 border-b border-slate-100 gap-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-slate-900">{t.listing_title}</h3>
                <p className="text-xs text-slate-500">Enter batch details to broadcast immediately on the national direct marketplace</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenAIModal(formData.crop_name, formData.state)}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <i data-lucide="sparkles" className="w-4 h-4"></i>
                {t.get_ai_price}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.crop_name}</label>
                <input
                  type="text"
                  required
                  value={formData.crop_name}
                  onChange={(e) => setFormData({...formData, crop_name: e.target.value})}
                  placeholder="e.g. Sharbati Wheat, Sona Masoori Paddy"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.quantity_quintals}</label>
                <input
                  type="number"
                  required
                  step="0.5"
                  value={formData.quantity_quintals}
                  onChange={(e) => setFormData({...formData, quantity_quintals: parseFloat(e.target.value)})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.price_per_quintal}</label>
                <input
                  type="number"
                  required
                  value={formData.unit_price}
                  onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value)})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.quality_grade}</label>
                <select
                  value={formData.quality_grade}
                  onChange={(e) => setFormData({...formData, quality_grade: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="A">Grade A (Premium Export Quality)</option>
                  <option value="B">Grade B (Standard Market Quality)</option>
                  <option value="C">Grade C (Processing / Feed Quality)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.mandi_location}</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">{t.state}</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="Punjab">Punjab</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Haryana">Haryana</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                </select>
              </div>

              <div className="sm:col-span-2 pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <i data-lucide="check-circle" className="w-5 h-5"></i>
                  {t.list_crop_btn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW: MY CROPS */}
      {currentSubPage === "my-crops" && (
        <div className="space-y-6">
          <div className="clean-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={filterCrop}
                onChange={(e) => setFilterCrop(e.target.value)}
                placeholder="Filter by crop name..."
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
              />
              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                <option value="ALL">All Grades</option>
                <option value="A">Grade A Only</option>
                <option value="B">Grade B Only</option>
                <option value="C">Grade C Only</option>
              </select>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredCrops.length} Active Lots
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCrops.map((crop) => (
              <div key={crop.id} className="clean-card p-5 flex flex-col justify-between hover:border-slate-300">
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      crop.quality_grade === "A"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}>
                      Grade {crop.quality_grade} Quality
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Listed Active
                    </span>
                  </div>

                  <h4 className="font-heading text-lg font-bold text-slate-900">{crop.crop_name}</h4>
                  
                  <div className="space-y-2 text-xs text-slate-600 py-3 my-3 border-y border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Batch Quantity:</span>
                      <span className="font-semibold text-slate-800">{crop.quantity_quintals} Quintals</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Base Asking Price:</span>
                      <span className="font-bold text-emerald-700">₹{crop.unit_price} / Qtl</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mandi Origin:</span>
                      <span className="text-slate-700">{crop.location}, {crop.state}</span>
                    </div>
                    {crop.pool_id && (
                      <div className="flex justify-between text-amber-700 font-semibold">
                        <span>Pooled Lot:</span>
                        <span>{crop.pool_id}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-500">Farmer: {crop.farmer_name}</span>
                  <button
                    onClick={() => onOpenAIModal(crop.crop_name, crop.state)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <i data-lucide="sparkles" className="w-3.5 h-3.5"></i>
                    AI Forecast
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: PAYOUTS */}
      {currentSubPage === "payouts" && (
        <div className="space-y-6">
          <div className="clean-card p-6 sm:p-8">
            <h3 className="font-heading text-lg font-bold text-slate-900 mb-2">{t.payout_escrow_title}</h3>
            <p className="text-xs text-slate-500 mb-6">Automated direct benefit disbursements guaranteed through banking Escrow smart contracts.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Direct DBT Linked Account</span>
                <span className="text-base font-bold text-slate-900 font-mono">SBIN000123456</span>
                <span className="block text-xs text-slate-600 mt-1">State Bank of India • Ludhiana Branch</span>
                <span className="inline-block mt-3 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  ✓ Verified DBT Active
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <span className="text-xs text-emerald-800 block mb-1">Total Lifetime Disbursed</span>
                <span className="text-2xl font-extrabold text-emerald-700">₹1,14,000</span>
                <span className="block text-xs text-emerald-600 mt-1">Zero commission deducted</span>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
                <span className="text-xs text-amber-800 block mb-1">Current In-Escrow Funds</span>
                <span className="text-2xl font-extrabold text-amber-600">₹1,16,500</span>
                <span className="block text-xs text-amber-700 mt-1">Funds locked from verified buyers</span>
              </div>
            </div>

            <h4 className="font-heading font-bold text-slate-900 text-sm mb-3">How Escrow Safeguards Your Produce</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center mb-2">1</div>
                <h5 className="font-bold text-slate-800 mb-1">Buyer Pre-Funds Escrow</h5>
                <p>Before dispatch begins, the buyer deposits 100% of the produce value into a protected Escrow account.</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center mb-2">2</div>
                <h5 className="font-bold text-slate-800 mb-1">Secure Pickup OTP</h5>
                <p>When the verified transporter arrives at your farm/mandi, share your 4-digit Pickup OTP only after physical loading.</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center mb-2">3</div>
                <h5 className="font-bold text-slate-800 mb-1">Instant Bank DBT</h5>
                <p>As soon as delivery is verified at the destination mandi, funds transfer automatically into your bank account.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================================
// 2. LOGISTICS PARTNER DASHBOARD LAYOUT & VIEWS
// ======================================================================
function LogisticsDashboardLayout({
  currentSubPage,
  onNavigate,
  orders,
  openOrders,
  onVerifyOTP,
  onSubmitBid,
  t,
  currentUser
}) {
  const [pickupOTP, setPickupOTP] = useState("");
  const [deliveryOTP, setDeliveryOTP] = useState("");
  const [weightVerified, setWeightVerified] = useState(false);
  const [packagingIntact, setPackagingIntact] = useState(false);
  const [payoutResult, setPayoutResult] = useState(null);
  const [verifyError, setVerifyError] = useState("");

  const [bidForm, setBidForm] = useState({
    order_id: null,
    bid_amount: 1800,
    vehicle_type: "Eicher 14ft Truck",
    driver_phone: "9765432109"
  });

  const availableLoads = openOrders.filter(o => o.status === "placed");
  const activePickups = orders.filter(o => o.status === "assigned");
  const inTransitOrders = orders.filter(o => o.status === "in_transit" || o.status === "delivered");

  const handleVerifyPickup = async (orderId) => {
    setVerifyError("");
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/verify-otp?step=pickup&otp=${pickupOTP}&weight_verified=${weightVerified}&packaging_intact=${packagingIntact}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (res.ok) {
        setPickupOTP("");
        setWeightVerified(false);
        setPackagingIntact(false);
        onVerifyOTP();
        alert("Pickup Verified Successfully! Order is now IN-TRANSIT.");
      } else {
        setVerifyError(data.detail || "Pickup verification failed. Check OTP.");
      }
    } catch (err) {
      console.error(err);
      setVerifyError("Network error occurred");
    }
  };

  const handleVerifyDelivery = async (orderId) => {
    setVerifyError("");
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/verify-otp?step=delivery&otp=${deliveryOTP}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (res.ok) {
        setDeliveryOTP("");
        setPayoutResult(data);
        onVerifyOTP();
        alert("Delivery Confirmed! Dual Escrow Payout has been released to your logistics account.");
      } else {
        setVerifyError(data.detail || "Delivery verification failed. Check OTP.");
      }
    } catch (err) {
      console.error(err);
      setVerifyError("Network error occurred");
    }
  };

  const handleBidSubmit = (e) => {
    e.preventDefault();
    if (!bidForm.order_id) return;
    onSubmitBid(bidForm);
    setBidForm({ order_id: null, bid_amount: 1800, vehicle_type: "Eicher 14ft Truck", driver_phone: "9765432109" });
  };

  return (
    <div className="space-y-6">
      {/* Role Header */}
      <div className="clean-card p-6 border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img 
            src="/krishi_logo.jpg" 
            alt="Logistics Hub" 
            className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-slate-900">Freight & Route-Pooling Logistics Hub</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                3PL Transporter
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Welcome back, <strong className="text-slate-800">{currentUser?.name || "Vikas Logistics"}</strong> • Smart route aggregation & dual-OTP dispatches
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium">
            Active Fleet: <strong>4 Trucks</strong>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
            Rating: 4.9 ★ (Verified Carrier)
          </span>
        </div>
      </div>

      {verifyError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <i data-lucide="alert-circle" className="w-4 h-4 text-red-600"></i>
          <span>{verifyError}</span>
        </div>
      )}

      {/* VIEW: AVAILABLE LOADS */}
      {currentSubPage === "available" && (
        <div className="space-y-6">
          <div className="clean-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-slate-900">Open Freight Loads ({availableLoads.length})</h3>
              <p className="text-xs text-slate-500">Farmers needing agricultural produce transport to terminal wholesale mandis</p>
            </div>
            <div className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
              💡 Smart Route Pooling saves up to 35% in fuel per trip
            </div>
          </div>

          {availableLoads.length === 0 ? (
            <div className="clean-card p-12 text-center text-slate-500">
              <i data-lucide="truck" className="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
              <p className="text-sm font-medium">No open freight loads currently waiting for transport.</p>
              <p className="text-xs text-slate-400 mt-1">Check active pickups or check back soon when buyers place orders!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {availableLoads.map((order) => (
                <div key={order.id} className="clean-card p-5 flex flex-col justify-between hover:border-slate-300">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        Freight Order #{order.id}
                      </span>
                      {order.pool_id && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {t.consolidated_badge}
                        </span>
                      )}
                    </div>

                    <h4 className="font-heading text-lg font-bold text-slate-900 mb-1">
                      {order.product?.crop_name || "Farm Produce"}
                    </h4>
                    
                    <div className="space-y-2 text-xs text-slate-600 py-3 my-2 border-y border-slate-100">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Payload Weight:</span>
                        <span className="font-semibold text-slate-900">{order.quantity} Quintals</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Pickup Location:</span>
                        <span className="text-slate-700">{order.product?.location || "Khanna Mandi, Punjab"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Destination Address:</span>
                        <span className="text-slate-700">{order.delivery_address}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Estimated Freight Payout:</span>
                        <span className="font-bold text-emerald-700">₹{order.freight_cost || 1800}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    {bidForm.order_id === order.id ? (
                      <form onSubmit={handleBidSubmit} className="space-y-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div className="font-bold text-slate-800">Submit Carrier Bid for Order #{order.id}</div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] text-slate-600 mb-1">Bid Amount (₹)</label>
                            <input
                              type="number"
                              required
                              value={bidForm.bid_amount}
                              onChange={(e) => setBidForm({...bidForm, bid_amount: parseFloat(e.target.value)})}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-600 mb-1">Vehicle Type</label>
                            <select
                              value={bidForm.vehicle_type}
                              onChange={(e) => setBidForm({...bidForm, vehicle_type: e.target.value})}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900"
                            >
                              <option value="Tata Ace">Tata Ace (1.5 Ton)</option>
                              <option value="Eicher 14ft Truck">Eicher 14ft (4 Ton)</option>
                              <option value="Container Truck">Container Truck (10 Ton)</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="submit"
                            className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                          >
                            Confirm Bid
                          </button>
                          <button
                            type="button"
                            onClick={() => setBidForm({ ...bidForm, order_id: null })}
                            className="py-2 px-3 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => setBidForm({ ...bidForm, order_id: order.id, bid_amount: order.freight_cost || 1800 })}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <i data-lucide="send" className="w-3.5 h-3.5"></i>
                        Bid for This Freight Lot
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: ACTIVE PICKUPS */}
      {currentSubPage === "pickups" && (
        <div className="space-y-6">
          <div className="clean-card p-4 sm:p-5">
            <h3 className="font-heading text-lg font-bold text-slate-900">Active Pickups at Farm Gates ({activePickups.length})</h3>
            <p className="text-xs text-slate-500">Verify weight at digital weighbridge, inspect packaging integrity, and enter Farmer's Pickup OTP</p>
          </div>

          {activePickups.length === 0 ? (
            <div className="clean-card p-12 text-center text-slate-500">
              <i data-lucide="package-check" className="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
              <p className="text-sm font-medium">No active pickups pending currently.</p>
              <p className="text-xs text-slate-400 mt-1">Accept bids on the Available Loads tab to assign loads to your fleet!</p>
            </div>
          ) : (
            <div className="space-y-5">
              {activePickups.map((order) => (
                <div key={order.id} className="clean-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-3">
                    <div>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                        Assigned Order #{order.id}
                      </span>
                      <h4 className="font-heading text-base font-bold text-slate-900 mt-1">
                        Pickup: {order.quantity} Quintals of {order.product?.crop_name}
                      </h4>
                    </div>
                    <span className="text-xs text-slate-500">
                      Destination: <strong>{order.delivery_address}</strong>
                    </span>
                  </div>

                  {/* Verification Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={weightVerified}
                        onChange={(e) => setWeightVerified(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
                      />
                      <span className="font-medium text-slate-700">{t.weight_verified_check}</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={packagingIntact}
                        onChange={(e) => setPackagingIntact(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
                      />
                      <span className="font-medium text-slate-700">{t.packaging_intact_check}</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        maxLength="4"
                        placeholder={t.enter_pickup_otp}
                        value={pickupOTP}
                        onChange={(e) => setPickupOTP(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-mono tracking-widest focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!pickupOTP}
                      onClick={() => handleVerifyPickup(order.id)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs transition-colors shadow-sm"
                    >
                      {t.verify_pickup_btn}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: IN-TRANSIT & DELIVERIES */}
      {currentSubPage === "in-transit" && (
        <div className="space-y-6">
          <div className="clean-card p-4 sm:p-5">
            <h3 className="font-heading text-lg font-bold text-slate-900">In-Transit Shipments & Final Mile Delivery ({inTransitOrders.length})</h3>
            <p className="text-xs text-slate-500">Live GPS tracking preview and final destination verification with buyer OTP</p>
          </div>

          {payoutResult && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <i data-lucide="check-circle" className="w-5 h-5 text-emerald-600"></i>
                {t.escrow_released}
              </div>
              <p>Farmer DBT Payout: <strong>₹{payoutResult.farmer_payout_inr}</strong> credited to farmer bank account.</p>
              <p>Logistics Freight Fee: <strong>₹{payoutResult.freight_payout_inr}</strong> credited to carrier wallet.</p>
            </div>
          )}

          {inTransitOrders.length === 0 ? (
            <div className="clean-card p-12 text-center text-slate-500">
              <i data-lucide="navigation" className="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
              <p className="text-sm font-medium">No vehicles currently on the road.</p>
              <p className="text-xs text-slate-400 mt-1">Complete a pickup on the Active Pickups tab to advance shipments to In-Transit!</p>
            </div>
          ) : (
            <div className="space-y-5">
              {inTransitOrders.map((order) => (
                <div key={order.id} className="clean-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                        order.status === "delivered" 
                          ? "bg-teal-50 text-teal-800 border border-teal-200"
                          : "bg-purple-50 text-purple-800 border border-purple-200"
                      }`}>
                        {order.status === "delivered" ? "Delivered & Settled" : "In-Transit En Route"}
                      </span>
                      <h4 className="font-heading text-base font-bold text-slate-900 mt-1">
                        Shipment #{order.id}: {order.quantity} Quintals {order.product?.crop_name}
                      </h4>
                    </div>

                    <div className="text-xs text-slate-600">
                      Buyer: <strong>{order.buyer_name}</strong>
                    </div>
                  </div>

                  {/* Route Map Visual Placeholder */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1 text-emerald-700">
                        <i data-lucide="map-pin" className="w-4 h-4"></i>
                        Origin: {order.product?.location || "Khanna, Punjab"}
                      </span>
                      <span className="text-slate-400">&mdash;&mdash; 320 KM &mdash;&mdash;</span>
                      <span className="flex items-center gap-1 text-blue-700">
                        <i data-lucide="navigation" className="w-4 h-4"></i>
                        Destination: {order.delivery_address}
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-600 h-full rounded-full transition-all duration-1000"
                        style={{ width: order.status === "delivered" ? "100%" : "68%" }}
                      ></div>
                    </div>
                  </div>

                  {order.status !== "delivered" && (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <div className="relative flex-1 min-w-[200px]">
                        <input
                          type="text"
                          maxLength="4"
                          placeholder={t.enter_delivery_otp}
                          value={deliveryOTP}
                          onChange={(e) => setDeliveryOTP(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 font-mono tracking-widest focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!deliveryOTP}
                        onClick={() => handleVerifyDelivery(order.id)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs transition-colors shadow-sm"
                      >
                        {t.verify_delivery_btn}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: FLEET OVERVIEW */}
      {currentSubPage === "fleet" && (
        <div className="space-y-6">
          <div className="clean-card p-6 sm:p-8">
            <h3 className="font-heading text-lg font-bold text-slate-900 mb-2">Registered Freight Vehicle Fleet</h3>
            <p className="text-xs text-slate-500 mb-6">Commercial carriers registered under carrier license with GPS telematics</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-slate-900">PB-10-CZ-4412</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">Active Ready</span>
                </div>
                <h5 className="font-bold text-slate-800 text-sm">Tata Ace Gold (1.5 Ton)</h5>
                <p className="text-xs text-slate-500 mt-1">Driver: Kuldeep Singh • +91 9765432109</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between">
                  <span>First-mile collection</span>
                  <span className="font-semibold text-emerald-700">Available</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-slate-900">PB-08-AX-9921</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold">In-Transit</span>
                </div>
                <h5 className="font-bold text-slate-800 text-sm">Eicher Pro 14ft (4.0 Ton)</h5>
                <p className="text-xs text-slate-500 mt-1">Driver: Manjeet Kumar • +91 9887766554</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between">
                  <span>Delhi National Highway</span>
                  <span className="font-semibold text-purple-700">En Route</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-slate-900">HR-26-TY-1044</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">Active Ready</span>
                </div>
                <h5 className="font-bold text-slate-800 text-sm">Ashok Leyland Container (10 Ton)</h5>
                <p className="text-xs text-slate-500 mt-1">Driver: Surinder Pal • +91 9776655443</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between">
                  <span>Bulk Hub Pooling</span>
                  <span className="font-semibold text-emerald-700">Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================================
// 3. BUYER / CUSTOMER DASHBOARD LAYOUT & VIEWS
// ======================================================================
function BuyerDashboardLayout({
  currentSubPage,
  onNavigate,
  crops,
  orders,
  onPlaceOrder,
  onOpenAIModal,
  t,
  currentUser
}) {
  const [filterCrop, setFilterCrop] = useState("");
  const [filterGrade, setFilterGrade] = useState("ALL");
  const [filterLocation, setFilterLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState(4000);

  const [selectedCrop, setSelectedCrop] = useState(null);
  const [orderQty, setOrderQty] = useState(10);
  const [deliveryAddr, setDeliveryAddr] = useState("Azadpur Mandi Complex, New Delhi - 110033");
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [isEscrowSubmitted, setIsEscrowSubmitted] = useState(false);

  const filteredCrops = crops.filter(c => {
    if (filterCrop && !c.crop_name.toLowerCase().includes(filterCrop.toLowerCase())) return false;
    if (filterGrade !== "ALL" && c.quality_grade !== filterGrade) return false;
    if (filterLocation && !c.location.toLowerCase().includes(filterLocation.toLowerCase()) && !c.state.toLowerCase().includes(filterLocation.toLowerCase())) return false;
    if (c.unit_price > maxPrice) return false;
    return true;
  });

  const handleOpenOrder = (crop) => {
    setSelectedCrop(crop);
    setOrderQty(Math.min(10, crop.quantity_quintals));
    setIsEscrowSubmitted(false);
    setShowOrderModal(true);
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!selectedCrop) return;
    onPlaceOrder({
      product_id: selectedCrop.id,
      buyer_id: currentUser?.id || 3,
      quantity: orderQty,
      delivery_address: deliveryAddr
    });
    setIsEscrowSubmitted(true);
    setTimeout(() => {
      setShowOrderModal(false);
    }, 1600);
  };

  return (
    <div className="space-y-6">
      {/* Role Header */}
      <div className="clean-card p-6 border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img 
            src="/krishi_logo.jpg" 
            alt="Buyer Portal" 
            className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-slate-900">Direct Agriculture Marketplace</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                Direct Buyer
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Welcome, <strong className="text-slate-800">{currentUser?.name || "Ankit Sharma"}</strong> • Fresh harvest directly from farm gates with Escrow security
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("orders")}
            className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <i data-lucide="package" className="w-4 h-4 text-emerald-600"></i>
            My Orders ({orders.length})
          </button>
          <span className="text-xs px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
            Saved 15.4% vs Retail
          </span>
        </div>
      </div>

      {/* VIEW: BROWSE MARKETPLACE */}
      {currentSubPage === "marketplace" && (
        <div className="space-y-6">
          {/* Search & Filters Card */}
          <div className="clean-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading font-bold text-slate-900 text-base">Filter Fresh Harvest Batches</h3>
              <span className="text-xs text-slate-500 font-medium">Showing {filteredCrops.length} active farm lots</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">{t.search_crop}</label>
                <input
                  type="text"
                  value={filterCrop}
                  onChange={(e) => setFilterCrop(e.target.value)}
                  placeholder="Wheat, Paddy, Tomatoes..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{t.grade_filter}</label>
                <select
                  value={filterGrade}
                  onChange={(e) => setFilterGrade(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="ALL">All Quality Grades</option>
                  <option value="A">Grade A (Premium Export)</option>
                  <option value="B">Grade B (Standard Market)</option>
                  <option value="C">Grade C (Processing)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{t.location_filter}</label>
                <input
                  type="text"
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  placeholder="State or Mandi location..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium text-slate-700 mb-1">
                  <span>{t.max_price}:</span>
                  <span className="font-bold text-emerald-700">₹{maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="5000"
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 mt-2"
                />
              </div>
            </div>
          </div>

          {/* Crops Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCrops.map((crop) => (
              <div key={crop.id} className="clean-card p-6 flex flex-col justify-between hover:border-slate-300">
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      crop.quality_grade === "A"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}>
                      Grade {crop.quality_grade} Certified
                    </span>
                    {crop.pool_id && (
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-full">
                        Pooled Lot
                      </span>
                    )}
                  </div>

                  <h4 className="font-heading text-lg font-bold text-slate-900">{crop.crop_name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Farmer: {crop.farmer_name}</p>

                  <div className="space-y-2 text-xs text-slate-600 py-3 my-3 border-y border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Available Stock:</span>
                      <span className="font-semibold text-slate-900">{crop.quantity_quintals} Quintals</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Direct Price:</span>
                      <span className="font-bold text-emerald-700 text-sm">₹{crop.unit_price} / Qtl</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Farm Location:</span>
                      <span className="text-slate-700">{crop.location}, {crop.state}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleOpenOrder(crop)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <i data-lucide="shield-check" className="w-4 h-4"></i>
                    {t.purchase_escrow}
                  </button>

                  <button
                    onClick={() => onOpenAIModal(crop.crop_name, crop.state)}
                    className="w-full py-1.5 text-slate-500 hover:text-emerald-700 font-medium text-[11px] flex items-center justify-center gap-1 transition-colors"
                  >
                    <i data-lucide="sparkles" className="w-3.5 h-3.5"></i>
                    {t.view_ai_forecast}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: MY ORDERS & TRACKING */}
      {currentSubPage === "orders" && (
        <div className="space-y-6">
          <div className="clean-card p-4 sm:p-5">
            <h3 className="font-heading text-lg font-bold text-slate-900">Your Agricultural Purchase Orders ({orders.length})</h3>
            <p className="text-xs text-slate-500">Track delivery status, transporter assignments, and OTP handoffs</p>
          </div>

          {orders.length === 0 ? (
            <div className="clean-card p-12 text-center text-slate-500">
              <i data-lucide="shopping-bag" className="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
              <p className="text-sm font-medium">No purchase orders placed yet.</p>
              <button
                onClick={() => onNavigate("marketplace")}
                className="mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div key={order.id} className="clean-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-500">Order #{order.id}</span>
                      <h4 className="font-heading text-base font-bold text-slate-900 mt-0.5">
                        {order.quantity} Quintals of {order.product?.crop_name || "Farm Produce"}
                      </h4>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">Total Escrow Value</span>
                      <span className="font-bold text-emerald-700 text-sm">₹{order.total_payable}</span>
                    </div>
                  </div>

                  {/* Status Pipeline */}
                  <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                    <div className={`p-2 rounded-xl border ${order.status ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-50 text-slate-400"}`}>
                      1. Placed
                    </div>
                    <div className={`p-2 rounded-xl border ${["assigned", "in_transit", "delivered"].includes(order.status) ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-50 text-slate-400"}`}>
                      2. Carrier Assigned
                    </div>
                    <div className={`p-2 rounded-xl border ${["in_transit", "delivered"].includes(order.status) ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-50 text-slate-400"}`}>
                      3. In-Transit
                    </div>
                    <div className={`p-2 rounded-xl border ${order.status === "delivered" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-50 text-slate-400"}`}>
                      4. Delivered
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-500 block">Delivery Address:</span>
                      <span className="font-medium text-slate-800">{order.delivery_address}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Your Secret Delivery OTP (Give only upon inspection):</span>
                      <span className="font-mono font-bold text-emerald-700 text-sm">{order.otp_delivery || "7788"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: SPEND & SAVINGS */}
      {currentSubPage === "savings" && (
        <div className="space-y-6">
          <div className="clean-card p-6 sm:p-8">
            <h3 className="font-heading text-lg font-bold text-slate-900 mb-2">Direct Procurement Savings Analysis</h3>
            <p className="text-xs text-slate-500 mb-6">Realized financial gains by eliminating intermediate commission agents & APMC markups</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs text-emerald-800 block mb-1">Average Markup Eliminated</span>
                <span className="text-3xl font-extrabold text-emerald-700">15.4%</span>
                <span className="text-xs text-emerald-600 block mt-1">vs wholesale retail middlemen</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-600 block mb-1">Total Procurement Spend</span>
                <span className="text-3xl font-extrabold text-slate-900">₹{orders.reduce((acc, o) => acc + (o.total_payable || 0), 0) || "48,500"}</span>
                <span className="text-xs text-slate-500 block mt-1">100% Escrow Protected</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-600 block mb-1">Farmer Impact Score</span>
                <span className="text-3xl font-extrabold text-emerald-700">+24.5%</span>
                <span className="text-xs text-slate-500 block mt-1">Directly into farmer bank accounts</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ORDER MODAL */}
      {showOrderModal && selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="clean-modal max-w-md w-full p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-heading text-lg font-bold text-slate-900">Purchase via Secure Escrow</h3>
                <p className="text-xs text-slate-500">{selectedCrop.crop_name} • Grade {selectedCrop.quality_grade}</p>
              </div>
              <button 
                onClick={() => setShowOrderModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <i data-lucide="x" className="w-5 h-5"></i>
              </button>
            </div>

            {isEscrowSubmitted ? (
              <div className="p-6 text-center text-emerald-700 space-y-2">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
                  <i data-lucide="check" className="w-6 h-6"></i>
                </div>
                <h4 className="font-heading font-bold text-base">Order Placed & Escrow Funded!</h4>
                <p className="text-xs text-slate-600">The freight order is now broadcast to logistics carriers for dispatch.</p>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Order Quantity (Quintals)</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedCrop.quantity_quintals}
                    value={orderQty}
                    onChange={(e) => setOrderQty(parseFloat(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Destination Delivery Address</label>
                  <textarea
                    required
                    rows="2"
                    value={deliveryAddr}
                    onChange={(e) => setDeliveryAddr(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  ></textarea>
                </div>

                {/* Price Breakdown */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Produce ({orderQty} Qtl @ ₹{selectedCrop.unit_price}):</span>
                    <span className="font-semibold text-slate-800">₹{orderQty * selectedCrop.unit_price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Freight & Logistics Pool:</span>
                    <span className="font-semibold text-slate-800">₹500</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                    <span>Total Escrow Payable:</span>
                    <span className="text-emerald-700 text-sm">₹{(orderQty * selectedCrop.unit_price) + 500}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <i data-lucide="lock" className="w-4 h-4"></i>
                  Lock Funds in Escrow & Order
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================================
// 4. VILLAGE AGENT DASHBOARD LAYOUT & VIEWS
// ======================================================================
function AgentDashboardLayout({
  currentSubPage,
  onNavigate,
  farmers,
  agentSummary,
  onAddFarmer,
  t,
  currentUser
}) {
  const [showFarmerModal, setShowFarmerModal] = useState(false);
  const [newFarmer, setNewFarmer] = useState({
    name: "",
    phone: "",
    village: "Khanna",
    state: "Punjab",
    bank_account_mock: "SBIN000998877",
    total_acres: 3.0
  });

  const handleFarmerSubmit = (e) => {
    e.preventDefault();
    onAddFarmer(newFarmer);
    setShowFarmerModal(false);
    setNewFarmer({ name: "", phone: "", village: "Khanna", state: "Punjab", bank_account_mock: "SBIN000998877", total_acres: 3.0 });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clean-card p-6 border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img 
            src="/krishi_logo.jpg" 
            alt="Agent Portal" 
            className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-slate-900">Village CSC / FPO Agent Portal</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                CSC Facilitator
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Assisting non-tech-savvy smallholder farmers with digital registration and produce pooling
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowFarmerModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-colors"
        >
          <i data-lucide="user-plus" className="w-4 h-4"></i>
          {t.nav_onboard_farmer}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="clean-card p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Assisted Farmers</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{agentSummary?.total_onboarded_farmers || farmers.length || 4}</div>
          <span className="text-[11px] text-emerald-600 mt-1 block">CSC Verified DBT</span>
        </div>

        <div className="clean-card p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Active Crop Batches</span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-2">{agentSummary?.total_active_listings || 5}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">{agentSummary?.total_listed_quintals || 265} Quintals Managed</span>
        </div>

        <div className="clean-card p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Total Estimated Yield</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-2">₹{((agentSummary?.total_estimated_value_inr || 580000) / 100000).toFixed(2)} Lakh</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Direct Buyer Pool</span>
        </div>

        <div className="clean-card p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Disbursement Method</span>
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 my-1">
            <i data-lucide="check-circle" className="w-4 h-4"></i> Direct DBT Bank Payout
          </div>
          <span className="text-[11px] text-slate-400">Zero cash intermediaries</span>
        </div>
      </div>

      {/* Farmer Roster Table */}
      <div className="clean-card p-6">
        <h4 className="font-heading text-base font-bold text-slate-900 mb-4">Assisted Smallholder Farmers Roster</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 bg-slate-50/70">
                <th className="py-3 px-3.5 font-semibold">Farmer Name</th>
                <th className="py-3 px-3.5 font-semibold">Phone</th>
                <th className="py-3 px-3.5 font-semibold">Village / State</th>
                <th className="py-3 px-3.5 font-semibold">Land Size</th>
                <th className="py-3 px-3.5 font-semibold">Mock Account</th>
                <th className="py-3 px-3.5 font-semibold text-right">DBT Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {farmers.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-3.5 font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-xs font-bold">
                      {f.name.charAt(0)}
                    </div>
                    {f.name}
                  </td>
                  <td className="py-3.5 px-3.5 font-mono text-slate-600">{f.phone}</td>
                  <td className="py-3.5 px-3.5">{f.village}, {f.state}</td>
                  <td className="py-3.5 px-3.5">{f.total_acres} Acres</td>
                  <td className="py-3.5 px-3.5 font-mono text-slate-500">{f.bank_account_mock}</td>
                  <td className="py-3.5 px-3.5 text-right">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-[11px]">
                      Verified DBT Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ONBOARD FARMER MODAL */}
      {showFarmerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="clean-modal max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-heading text-lg font-bold text-slate-900">Onboard Smallholder Farmer</h3>
              <button onClick={() => setShowFarmerModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <i data-lucide="x" className="w-5 h-5"></i>
              </button>
            </div>

            <form onSubmit={handleFarmerSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Farmer Full Name</label>
                <input
                  type="text"
                  required
                  value={newFarmer.name}
                  onChange={(e) => setNewFarmer({...newFarmer, name: e.target.value})}
                  placeholder="e.g. Balwinder Singh"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  value={newFarmer.phone}
                  onChange={(e) => setNewFarmer({...newFarmer, phone: e.target.value})}
                  placeholder="9876543210"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Village Location</label>
                  <input
                    type="text"
                    required
                    value={newFarmer.village}
                    onChange={(e) => setNewFarmer({...newFarmer, village: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Cultivated Land (Acres)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newFarmer.total_acres}
                    onChange={(e) => setNewFarmer({...newFarmer, total_acres: parseFloat(e.target.value)})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mock DBT Bank Account</label>
                <input
                  type="text"
                  required
                  value={newFarmer.bank_account_mock}
                  onChange={(e) => setNewFarmer({...newFarmer, bank_account_mock: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm"
              >
                Complete Farmer Onboarding
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================================
// 5. PUBLIC LANDING / GATEWAY PAGE (UNAUTHENTICATED)
// ======================================================================
function PublicGatewayView({ onOpenAuth, onDemoLogin, onOpenAIModal, t }) {
  return (
    <div className="space-y-10 py-6 max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
          <i data-lucide="shield-check" className="w-4 h-4 text-emerald-600"></i>
          {t.sih_badge} Direct Farmer-to-Buyer National Marketplace
        </div>

        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Empowering Indian Agriculture with <span className="text-emerald-600">Direct Farm Gate Sales</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {t.ministry_sub}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onOpenAuth("login", "farmer")}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all flex items-center gap-2"
          >
            <i data-lucide="log-in" className="w-4 h-4"></i>
            Enter Platform Portal
          </button>

          <button
            onClick={() => onOpenAIModal("Sharbati Wheat", "Punjab")}
            className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm shadow-sm transition-all flex items-center gap-2"
          >
            <i data-lucide="sparkles" className="w-4 h-4 text-emerald-600"></i>
            {t.ai_engine_btn}
          </button>
        </div>
      </div>

      {/* 1-Click Quick Demo Access Bar */}
      <div className="clean-card p-5 max-w-4xl mx-auto space-y-3">
        <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <i data-lucide="zap" className="w-4 h-4 text-amber-500"></i>
            Instant 1-Click Role Testing (Preloaded Demo Accounts)
          </span>
          <span className="text-slate-400 font-mono">Demo Password: pass123</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <button
            type="button"
            onClick={() => onDemoLogin("9876543210")}
            className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-left transition-colors"
          >
            <span className="text-lg block mb-1">🌾</span>
            <div className="font-bold text-slate-900">Ramesh Kumar</div>
            <div className="text-[11px] text-emerald-700 font-semibold">Farmer Role</div>
          </button>

          <button
            type="button"
            onClick={() => onDemoLogin("9988776655")}
            className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-left transition-colors"
          >
            <span className="text-lg block mb-1">🛒</span>
            <div className="font-bold text-slate-900">Ankit Sharma</div>
            <div className="text-[11px] text-blue-700 font-semibold">Buyer Role</div>
          </button>

          <button
            type="button"
            onClick={() => onDemoLogin("9765432109")}
            className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-left transition-colors"
          >
            <span className="text-lg block mb-1">🚚</span>
            <div className="font-bold text-slate-900">Vikas Logistics</div>
            <div className="text-[11px] text-purple-700 font-semibold">Logistics Carrier</div>
          </button>

          <button
            type="button"
            onClick={() => onDemoLogin("9812345678")}
            className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-left transition-colors"
          >
            <span className="text-lg block mb-1">🏢</span>
            <div className="font-bold text-slate-900">Gurpreet Singh</div>
            <div className="text-[11px] text-amber-700 font-semibold">Village CSC Agent</div>
          </button>
        </div>
      </div>

      {/* Role Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="clean-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold">
            🌾
          </div>
          <h3 className="font-heading font-bold text-slate-900 text-base">For Farmers</h3>
          <p className="text-xs text-slate-600">
            List produce in seconds via vernacular voice. Access Scikit-Learn fair price intelligence and guaranteed Escrow payments directly into your bank DBT.
          </p>
          <button
            onClick={() => onOpenAuth("login", "farmer")}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 pt-1"
          >
            Access Farmer Portal &rarr;
          </button>
        </div>

        <div className="clean-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold">
            🛒
          </div>
          <h3 className="font-heading font-bold text-slate-900 text-base">For Buyers & Consumers</h3>
          <p className="text-xs text-slate-600">
            Procure fresh harvest directly from farm gates. Save up to 15.4% by cutting commission agents, with 100% Escrow deposit protection until delivery.
          </p>
          <button
            onClick={() => onOpenAuth("login", "buyer")}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 pt-1"
          >
            Browse Marketplace &rarr;
          </button>
        </div>

        <div className="clean-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center font-bold">
            🚚
          </div>
          <h3 className="font-heading font-bold text-slate-900 text-base">For Logistics Carriers</h3>
          <p className="text-xs text-slate-600">
            Consolidated hub-and-spoke freight loads. Save 35% on fuel through smart route aggregation, dual-OTP dispatches, and instant freight payouts.
          </p>
          <button
            onClick={() => onOpenAuth("login", "transporter")}
            className="text-xs font-semibold text-purple-700 hover:text-purple-800 flex items-center gap-1 pt-1"
          >
            Access Logistics Hub &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

// ======================================================================
// MAIN APP ROOT (RBAC NAVIGATION, SIDEBAR, HEADER, ROUTER)
// ======================================================================
function App() {
  const [lang, setLang] = useState(() => localStorage.getItem("agri_lang") || "en");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("agri_user") || "null");
    } catch (e) {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("agri_token") || "");

  // Navigation State
  const [currentHash, setCurrentHash] = useState(() => window.location.hash || "#/");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rbacAlert, setRbacAlert] = useState("");

  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authTargetRole, setAuthTargetRole] = useState("farmer");
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiModalCrop, setAiModalCrop] = useState("Sharbati Wheat");
  const [aiModalState, setAiModalState] = useState("Punjab");

  // Data Store
  const [crops, setCrops] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [agentSummary, setAgentSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [openOrders, setOpenOrders] = useState([]);

  const t = I18N_TRANSLATIONS[lang] || I18N_TRANSLATIONS.en;

  // Hash Navigation Listener
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || "#/");
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Fetch Core Data
  useEffect(() => {
    fetchCrops();
    fetchFarmers();
    fetchAgentSummary();
    fetchOrders();
    fetchOpenOrders();
  }, [currentUser]);

  // Lucide Icons Render trigger
  useEffect(() => {
    lucide.createIcons();
  });

  // Strict RBAC Guard & Route Enforcement
  useEffect(() => {
    const hash = currentHash.replace(/^#\/?/, "");
    const segments = hash.split("/");
    const primaryRoute = segments[0] || "";

    if (!currentUser) {
      // Unauthenticated users can only view gateway/public routes
      if (primaryRoute && !["", "login", "register", "gateway"].includes(primaryRoute)) {
        window.location.hash = "#/";
      }
      return;
    }

    // Authenticated user role check
    const allowedRole = currentUser.role; // 'farmer', 'buyer', 'transporter', 'agent'

    // If on empty or root or login, redirect to default landing for that role
    if (!primaryRoute || primaryRoute === "login" || primaryRoute === "register" || primaryRoute === "gateway") {
      if (allowedRole === "farmer") window.location.hash = "#/farmer/overview";
      else if (allowedRole === "transporter") window.location.hash = "#/logistics/available";
      else if (allowedRole === "buyer") window.location.hash = "#/customer/marketplace";
      else if (allowedRole === "agent") window.location.hash = "#/agent/overview";
      return;
    }

    // Check if current primary route matches user role
    const roleRouteMap = {
      farmer: "farmer",
      transporter: "logistics",
      buyer: "customer",
      agent: "agent"
    };

    const expectedPrimary = roleRouteMap[allowedRole];

    if (primaryRoute !== expectedPrimary) {
      // Unauthorized attempt to access another role's dashboard
      setRbacAlert(`Access Restricted: As a registered ${allowedRole.toUpperCase()}, you only have access to your dedicated portal.`);
      window.location.hash = `/${expectedPrimary}/${allowedRole === "transporter" ? "available" : (allowedRole === "buyer" ? "marketplace" : "overview")}`;
      setTimeout(() => setRbacAlert(""), 4000);
    }
  }, [currentHash, currentUser]);

  const handleAuthSuccess = (user, accessToken) => {
    setCurrentUser(user);
    setToken(accessToken);
    localStorage.setItem("agri_user", JSON.stringify(user));
    localStorage.setItem("agri_token", accessToken);

    // Redirect to user's dedicated dashboard
    if (user.role === "farmer") window.location.hash = "#/farmer/overview";
    else if (user.role === "transporter") window.location.hash = "#/logistics/available";
    else if (user.role === "buyer") window.location.hash = "#/customer/marketplace";
    else if (user.role === "agent") window.location.hash = "#/agent/overview";
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken("");
    localStorage.removeItem("agri_user");
    localStorage.removeItem("agri_token");
    window.location.hash = "#/";
  };

  const handleDemoLogin = async (phone, pass = "pass123") => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password: pass })
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        handleAuthSuccess(data.user, data.access_token);
      } else {
        alert(data.detail || "Demo login failed");
      }
    } catch (err) {
      console.error(err);
      alert("Network error: Could not reach API backend.");
    }
  };

  const fetchCrops = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/crops`);
      const data = await res.json();
      setCrops(data);
    } catch (err) {
      console.error("Error fetching crops:", err);
    }
  };

  const fetchFarmers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agent/farmers?agent_id=2`);
      const data = await res.json();
      setFarmers(data);
    } catch (err) {
      console.error("Error fetching farmers:", err);
    }
  };

  const fetchAgentSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agent/summary?agent_id=2`);
      const data = await res.json();
      setAgentSummary(data);
    } catch (err) {
      console.error("Error fetching agent summary:", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  const fetchOpenOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/transport/orders`);
      const data = await res.json();
      setOpenOrders(data);
    } catch (err) {
      console.error("Error fetching open transport orders:", err);
    }
  };

  const handleAddCrop = async (cropData) => {
    try {
      const res = await fetch(`${API_BASE}/api/crops`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cropData)
      });
      if (res.ok) {
        fetchCrops();
        alert("Produce Batch Successfully Published to Marketplace!");
        window.location.hash = "#/farmer/my-crops";
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFarmer = async (farmerData) => {
    try {
      const res = await fetch(`${API_BASE}/api/agent/farmers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...farmerData, agent_id: 2})
      });
      if (res.ok) {
        fetchFarmers();
        fetchAgentSummary();
        alert("Smallholder Farmer Onboarded Successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlaceOrder = async (orderData) => {
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        fetchCrops();
        fetchOrders();
        fetchOpenOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitBid = async (bidData) => {
    try {
      const res = await fetch(`${API_BASE}/api/transport/bids`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...bidData, transporter_id: currentUser?.id || 4})
      });
      const data = await res.json();
      if (res.ok) {
        await fetch(`${API_BASE}/api/transport/bids/${data.id}/accept`, { method: "PUT" });
        fetchOrders();
        fetchOpenOrders();
        alert("Freight Bid Submitted and Order Assigned to Your Fleet!");
        window.location.hash = "#/logistics/pickups";
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAIModal = (cropName, stateName) => {
    setAiModalCrop(cropName || "Sharbati Wheat");
    setAiModalState(stateName || "Punjab");
    setAiModalOpen(true);
  };

  // Determine Current Route Segments
  const parsedRoute = useMemo(() => {
    const raw = currentHash.replace(/^#\/?/, "");
    const parts = raw.split("/");
    return {
      portal: parts[0] || "",
      subpage: parts[1] || (parts[0] === "logistics" ? "available" : (parts[0] === "customer" ? "marketplace" : "overview"))
    };
  }, [currentHash]);

  const navigateTo = (subpage) => {
    if (currentUser?.role === "farmer") window.location.hash = `#/farmer/${subpage}`;
    else if (currentUser?.role === "transporter") window.location.hash = `#/logistics/${subpage}`;
    else if (currentUser?.role === "buyer") window.location.hash = `#/customer/${subpage}`;
    else if (currentUser?.role === "agent") window.location.hash = `#/agent/${subpage}`;
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf9] text-slate-900">
      {/* RBAC UNAUTHORIZED ALERT BANNER */}
      {rbacAlert && (
        <div className="sticky top-0 z-50 bg-amber-500 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <i data-lucide="shield-alert" className="w-4 h-4 shrink-0"></i>
            <span>{rbacAlert}</span>
          </div>
          <button onClick={() => setRbacAlert("")} className="text-white hover:opacity-80">
            <i data-lucide="x" className="w-4 h-4"></i>
          </button>
        </div>
      )}

      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand & Emblem Logo */}
          <div className="flex items-center gap-3">
            {currentUser && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              >
                <i data-lucide="menu" className="w-5 h-5"></i>
              </button>
            )}

            <a href="#/" className="flex items-center gap-3 group">
              <img 
                src="/krishi_logo.jpg" 
                alt="KrishiDirect Logo" 
                className="w-10 h-10 object-contain rounded-full border border-slate-200 bg-white p-0.5 shadow-xs group-hover:border-emerald-500 transition-colors" 
              />
              <div>
                <h1 className="font-heading text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  {t.title}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {t.sih_badge}
                  </span>
                </h1>
                <p className="text-[11px] text-slate-500 hidden sm:block">{t.tagline}</p>
              </div>
            </a>
          </div>

          {/* Right Header Navigation */}
          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <select
              value={lang}
              onChange={(e) => {
                const newLang = e.target.value;
                setLang(newLang);
                localStorage.setItem("agri_lang", newLang);
              }}
              className="bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold rounded-xl px-2.5 py-1.5 focus:border-emerald-600 outline-none cursor-pointer"
            >
              <option value="en">🌐 English</option>
              <option value="hi">🌐 हिंदी (Hindi)</option>
              <option value="te">🌐 తెలుగు (Telugu)</option>
            </select>

            {/* AI Fair Price Trigger */}
            <button
              onClick={() => handleOpenAIModal("Sharbati Wheat", "Punjab")}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200 text-xs font-semibold transition-colors"
            >
              <i data-lucide="sparkles" className="w-3.5 h-3.5"></i>
              <span>{t.ai_engine_btn}</span>
            </button>

            {/* Profile / Auth Button */}
            {currentUser ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-900">{currentUser.name}</span>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wide">
                    {currentUser.role === "transporter" ? "Logistics Carrier" : currentUser.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <i data-lucide="log-out" className="w-3.5 h-3.5"></i>
                  <span className="hidden sm:inline">{t.logout_btn}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setAuthMode("login"); setAuthModalOpen(true); }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-colors"
                >
                  <i data-lucide="log-in" className="w-3.5 h-3.5"></i>
                  <span>{t.login_btn}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* DASHBOARD BODY (SIDEBAR + MAIN CONTENT AREA) */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 gap-6">
        {currentUser ? (
          <>
            {/* DESKTOP DEDICATED ROLE SIDEBAR */}
            <aside className="hidden md:flex flex-col w-64 shrink-0 space-y-6">
              <div className="clean-card p-4 space-y-4 bg-white">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <img 
                    src="/krishi_logo.jpg" 
                    alt="Emblem" 
                    className="w-8 h-8 rounded-full border border-slate-200 p-0.5 object-contain"
                  />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Dashboard</span>
                    <span className="font-heading font-bold text-xs text-slate-900">
                      {currentUser.role === "farmer" && "Farmer Navigation"}
                      {currentUser.role === "transporter" && "Logistics Navigation"}
                      {currentUser.role === "buyer" && "Buyer Navigation"}
                      {currentUser.role === "agent" && "Agent Navigation"}
                    </span>
                  </div>
                </div>

                {/* ROLE NAVIGATION LINKS */}
                <nav className="space-y-1 text-xs font-medium">
                  {currentUser.role === "farmer" && (
                    <>
                      <button
                        onClick={() => navigateTo("overview")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "overview" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="layout-dashboard" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_overview}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("list-produce")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "list-produce" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="plus-circle" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_list_produce}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("my-crops")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "my-crops" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="sprout" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_my_crops}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                          {crops.length}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("payouts")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "payouts" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="credit-card" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_payouts}
                        </span>
                      </button>

                      <button
                        onClick={() => handleOpenAIModal("Sharbati Wheat", "Punjab")}
                        className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <i data-lucide="sparkles" className="w-4 h-4 text-emerald-600"></i>
                        {t.nav_ai_engine}
                      </button>
                    </>
                  )}

                  {currentUser.role === "transporter" && (
                    <>
                      <button
                        onClick={() => navigateTo("available")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "available" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="layers" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_available_loads}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {openOrders.filter(o => o.status === "placed").length}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("pickups")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "pickups" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="package-check" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_active_pickups}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                          {orders.filter(o => o.status === "assigned").length}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("in-transit")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "in-transit" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="navigation" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_in_transit}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                          {orders.filter(o => o.status === "in_transit" || o.status === "delivered").length}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("fleet")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors ${
                          parsedRoute.subpage === "fleet" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <i data-lucide="truck" className="w-4 h-4 text-emerald-600"></i>
                        {t.nav_fleet}
                      </button>
                    </>
                  )}

                  {currentUser.role === "buyer" && (
                    <>
                      <button
                        onClick={() => navigateTo("marketplace")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "marketplace" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="shopping-bag" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_marketplace}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("orders")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "orders" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="package" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_my_orders}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                          {orders.length}
                        </span>
                      </button>

                      <button
                        onClick={() => navigateTo("savings")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors ${
                          parsedRoute.subpage === "savings" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <i data-lucide="pie-chart" className="w-4 h-4 text-emerald-600"></i>
                        {t.nav_savings}
                      </button>

                      <button
                        onClick={() => handleOpenAIModal("Sharbati Wheat", "Punjab")}
                        className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <i data-lucide="sparkles" className="w-4 h-4 text-emerald-600"></i>
                        {t.nav_ai_engine}
                      </button>
                    </>
                  )}

                  {currentUser.role === "agent" && (
                    <>
                      <button
                        onClick={() => navigateTo("overview")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors ${
                          parsedRoute.subpage === "overview" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <i data-lucide="layout-dashboard" className="w-4 h-4 text-emerald-600"></i>
                        {t.nav_overview}
                      </button>

                      <button
                        onClick={() => navigateTo("farmers")}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          parsedRoute.subpage === "farmers" 
                            ? "bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <i data-lucide="users" className="w-4 h-4 text-emerald-600"></i>
                          {t.nav_assisted_farmers}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold">
                          {farmers.length}
                        </span>
                      </button>
                    </>
                  )}
                </nav>
              </div>

              {/* Bottom Support Card */}
              <div className="clean-card p-4 text-xs text-slate-500 space-y-2">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <i data-lucide="help-circle" className="w-4 h-4 text-emerald-600"></i>
                  Kisan Call Center
                </div>
                <p>Toll-free agricultural support & mandi inquiries: 1800-180-1551</p>
              </div>
            </aside>

            {/* MOBILE SLIDE-OUT DRAWER */}
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-50 md:hidden flex">
                <div 
                  className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
                  onClick={() => setMobileMenuOpen(false)}
                ></div>

                <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10 animate-slideRight">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <img 
                          src="/krishi_logo.jpg" 
                          alt="Logo" 
                          className="w-9 h-9 object-contain rounded-full border border-slate-200 p-0.5"
                        />
                        <div>
                          <h3 className="font-heading font-bold text-slate-900 text-sm">KrishiDirect</h3>
                          <span className="text-[10px] text-emerald-700 font-semibold uppercase">{currentUser.role}</span>
                        </div>
                      </div>
                      <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-400">
                        <i data-lucide="x" className="w-5 h-5"></i>
                      </button>
                    </div>

                    <nav className="space-y-1 text-xs">
                      {currentUser.role === "farmer" && (
                        <>
                          <button onClick={() => navigateTo("overview")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_overview}</button>
                          <button onClick={() => navigateTo("list-produce")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_list_produce}</button>
                          <button onClick={() => navigateTo("my-crops")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_my_crops}</button>
                          <button onClick={() => navigateTo("payouts")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_payouts}</button>
                        </>
                      )}
                      {currentUser.role === "transporter" && (
                        <>
                          <button onClick={() => navigateTo("available")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_available_loads}</button>
                          <button onClick={() => navigateTo("pickups")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_active_pickups}</button>
                          <button onClick={() => navigateTo("in-transit")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_in_transit}</button>
                          <button onClick={() => navigateTo("fleet")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_fleet}</button>
                        </>
                      )}
                      {currentUser.role === "buyer" && (
                        <>
                          <button onClick={() => navigateTo("marketplace")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_marketplace}</button>
                          <button onClick={() => navigateTo("orders")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_my_orders}</button>
                          <button onClick={() => navigateTo("savings")} className="w-full text-left p-2.5 rounded-lg font-semibold hover:bg-slate-50">{t.nav_savings}</button>
                        </>
                      )}
                    </nav>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <i data-lucide="log-out" className="w-4 h-4"></i>
                    {t.logout_btn}
                  </button>
                </div>
              </div>
            )}

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 min-w-0">
              {currentUser.role === "farmer" && (
                <FarmerDashboardLayout
                  currentSubPage={parsedRoute.subpage}
                  onNavigate={navigateTo}
                  crops={crops}
                  onAddCrop={handleAddCrop}
                  onOpenAIModal={handleOpenAIModal}
                  t={t}
                  currentUser={currentUser}
                />
              )}

              {currentUser.role === "transporter" && (
                <LogisticsDashboardLayout
                  currentSubPage={parsedRoute.subpage}
                  onNavigate={navigateTo}
                  orders={orders}
                  openOrders={openOrders}
                  onVerifyOTP={() => { fetchOrders(); fetchOpenOrders(); }}
                  onSubmitBid={handleSubmitBid}
                  t={t}
                  currentUser={currentUser}
                />
              )}

              {currentUser.role === "buyer" && (
                <BuyerDashboardLayout
                  currentSubPage={parsedRoute.subpage}
                  onNavigate={navigateTo}
                  crops={crops}
                  orders={orders}
                  onPlaceOrder={handlePlaceOrder}
                  onOpenAIModal={handleOpenAIModal}
                  t={t}
                  currentUser={currentUser}
                />
              )}

              {currentUser.role === "agent" && (
                <AgentDashboardLayout
                  currentSubPage={parsedRoute.subpage}
                  onNavigate={navigateTo}
                  farmers={farmers}
                  agentSummary={agentSummary}
                  onAddFarmer={handleAddFarmer}
                  t={t}
                  currentUser={currentUser}
                />
              )}
            </main>
          </>
        ) : (
          /* PUBLIC GATEWAY WHEN UNAUTHENTICATED */
          <main className="flex-1 w-full">
            <PublicGatewayView
              onOpenAuth={(mode, role) => {
                setAuthMode(mode);
                setAuthTargetRole(role || "farmer");
                setAuthModalOpen(true);
              }}
              onDemoLogin={handleDemoLogin}
              onOpenAIModal={handleOpenAIModal}
              t={t}
            />
          </main>
        )}
      </div>

      {/* AUTHENTICATION MODAL */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authMode}
        defaultRole={authTargetRole}
        t={t}
      />

      {/* AI PRICE PREDICTOR MODAL */}
      <PricePredictorModal
        isOpen={aiModalOpen}
        cropName={aiModalCrop}
        stateName={aiModalState}
        onClose={() => setAiModalOpen(false)}
      />

      {/* MINIMALISTIC FOOTER */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img 
              src="/krishi_logo.jpg" 
              alt="KrishiDirect" 
              className="w-5 h-5 rounded-full object-contain"
            />
            <span className="font-medium text-slate-700">KrishiDirect • Direct Farmer-to-Buyer Marketplace</span>
          </div>
          <p className="text-slate-400">
            Smart India Hackathon SIH26033 • FastAPI & Scikit-Learn RandomForest Architecture
          </p>
        </div>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
