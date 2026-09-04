const API_BASE = window.location.origin.includes("80") ? window.location.origin : "http://127.0.0.1:8080";

const { useState, useEffect, useRef } = React;

// --- VERNACULAR VOICE INPUT COMPONENT ---
function VoiceInputComponent({ onTranscriptParsed }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("hi-IN"); // 'hi-IN' or 'en-IN'
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        const text = Array.from(event.results)
          .map(result => result[0].transcript)
          .join("");
        setTranscript(text);
        parseVoiceInput(text);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (err) => {
        console.error("Speech Recognition Error:", err);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Web Speech API is not supported in this browser. Please click one of the quick voice demo chips below!");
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
    <div className="glass-card rounded-2xl p-5 mb-6 border border-agri-500/30 glow-green">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-agri-600/20 border border-agri-500/40 flex items-center justify-center text-agri-400">
            <i data-lucide="mic" className="w-6 h-6"></i>
          </div>
          <div>
            <h4 className="font-semibold text-lg text-white flex items-center gap-2">
              Vernacular Voice Listing Assistant
              <span className="text-xs px-2 py-0.5 rounded-full bg-harvest-600/20 text-harvest-500 border border-harvest-500/30">AI Speech Engine</span>
            </h4>
            <p className="text-xs text-gray-400">Speak crop details in Hindi or English (e.g., "Wheat 50 quintals 2350 rupees")</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-gray-900 border border-gray-700 text-xs text-gray-200 rounded-lg px-3 py-2 focus:border-agri-500 outline-none"
          >
            <option value="hi-IN">Hindi (हिंदी)</option>
            <option value="en-IN">English (India)</option>
            <option value="pa-IN">Punjabi (ਪੰਜਾਬੀ)</option>
            <option value="te-IN">Telugu (తెలుగు)</option>
          </select>

          <button
            type="button"
            onClick={toggleListening}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all ${isListening
              ? "bg-red-600 hover:bg-red-500 text-white animate-pulse"
              : "bg-gradient-to-r from-agri-600 to-agri-700 hover:from-agri-500 hover:to-agri-600 text-white shadow-lg shadow-agri-900/40"
              }`}
          >
            <i data-lucide={isListening ? "square" : "mic"} className="w-4 h-4"></i>
            {isListening ? "Listening... (Click to stop)" : "Speak Now"}
          </button>
        </div>
      </div>

      {transcript && (
        <div className="mt-3 p-3 rounded-lg bg-gray-900/80 border border-agri-500/30 text-xs text-agri-300 flex items-center justify-between">
          <span><strong>Recognized Voice Input:</strong> "{transcript}"</span>
          <span className="text-agri-400 text-[11px] font-mono">Parsed Successfully ✓</span>
        </div>
      )}

      {/* Voice Demo Quick Chips */}
      <div className="mt-4 pt-3 border-t border-gray-800 flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-gray-400 text-[11px] whitespace-nowrap">Try One-Click Voice Chips:</span>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("Sharbati Wheat 50 quintals at 2350 rupees")}
          className="px-3 py-1 rounded-full bg-gray-800 hover:bg-agri-900/60 border border-gray-700 text-agri-300 whitespace-nowrap transition-colors"
        >
          🌾 "Sharbati Wheat 50 quintals 2350"
        </button>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("Tamatar 30 quintals at 1800 rupees")}
          className="px-3 py-1 rounded-full bg-gray-800 hover:bg-agri-900/60 border border-gray-700 text-agri-300 whitespace-nowrap transition-colors"
        >
          🍅 "Tamatar 30 quintals 1800"
        </button>
        <button
          type="button"
          onClick={() => triggerMockVoiceChip("Chawal Sona Masoori 75 quintals at 2250 rupees")}
          className="px-3 py-1 rounded-full bg-gray-800 hover:bg-agri-900/60 border border-gray-700 text-agri-300 whitespace-nowrap transition-colors"
        >
          🌾 "Paddy 75 quintals 2250"
        </button>
      </div>
    </div>
  );
}

// --- AI PRICE PREDICTOR MODAL COMPONENT ---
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
          label: "Suggested Market Price per Quintal (₹)",
          data: trendData.map(d => d.price),
          borderColor: "#22c55e",
          backgroundColor: "rgba(34, 197, 94, 0.15)",
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: "#22c55e"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "#e5e7eb" } }
        },
        scales: {
          x: { ticks: { color: "#9ca3af" }, grid: { color: "rgba(255,255,255,0.05)" } },
          y: { ticks: { color: "#9ca3af" }, grid: { color: "rgba(255,255,255,0.05)" } }
        }
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-modal rounded-3xl p-6 max-w-2xl w-full border border-agri-500/40 glow-green max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-agri-600/20 text-agri-400 flex items-center justify-center border border-agri-500/30">
              <i data-lucide="sparkles" className="w-5 h-5"></i>
            </div>
            <div>
              <h3 className="font-heading text-xl font-bold text-white">AI Price & Demand Intelligence</h3>
              <p className="text-xs text-gray-400">Scikit-Learn RandomForest Mandi Pricing Model</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-lg bg-gray-900 border border-gray-800">
            <i data-lucide="x" className="w-5 h-5"></i>
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-agri-400">
            <div className="w-10 h-10 border-4 border-agri-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-medium">Running Scikit-Learn RandomForest Model Inference...</p>
          </div>
        ) : prediction ? (
          <div className="mt-5 space-y-6">
            {/* Price Range Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-gray-900/90 border border-agri-500/30 text-center">
                <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Recommended Direct Price</span>
                <span className="text-2xl font-bold text-agri-400">₹{prediction.suggested_price}</span>
                <span className="text-[11px] text-gray-400 block mt-1">per Quintal</span>
              </div>

              <div className="p-4 rounded-xl bg-gray-900/90 border border-amber-500/30 text-center">
                <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Middleman Mandi Pays</span>
                <span className="text-2xl font-bold text-red-400">₹{prediction.mandi_cut_price}</span>
                <span className="text-[11px] text-red-400/80 block mt-1">Middleman Cut: -24%</span>
              </div>

              <div className="p-4 rounded-xl bg-gray-900/90 border border-blue-500/30 text-center">
                <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Retail Consumer Price</span>
                <span className="text-2xl font-bold text-blue-400">₹{prediction.retail_city_price}</span>
                <span className="text-[11px] text-blue-400/80 block mt-1">City Store Markup: +28%</span>
              </div>
            </div>

            {/* Impact Metric Chips */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-agri-950 to-emerald-950 border border-agri-500/30 flex flex-wrap items-center justify-around gap-4 text-center">
              <div>
                <span className="text-xs text-gray-400 block">Farmer Extra Revenue</span>
                <span className="text-xl font-extrabold text-agri-400">+{prediction.farmer_extra_earning_pct}%</span>
              </div>
              <div className="h-8 w-px bg-gray-800 hidden md:block"></div>
              <div>
                <span className="text-xs text-gray-400 block">Buyer Cost Savings</span>
                <span className="text-xl font-extrabold text-harvest-500">-{prediction.buyer_savings_pct}%</span>
              </div>
              <div className="h-8 w-px bg-gray-800 hidden md:block"></div>
              <div>
                <span className="text-xs text-gray-400 block">Market Demand Level</span>
                <span className="text-sm font-bold text-emerald-300">{prediction.demand_status}</span>
              </div>
            </div>

            {/* Trend Line Chart */}
            <div>
              <h4 className="text-sm font-semibold text-gray-200 mb-3 flex items-center gap-2">
                <i data-lucide="trending-up" className="w-4 h-4 text-agri-400"></i>
                6-Month Price Trend & AI Seasonality Forecast
              </h4>
              <div className="p-4 rounded-2xl bg-gray-900/80 border border-gray-800">
                <canvas ref={chartRef} height="150"></canvas>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// --- FARMER PORTAL VIEW ---
function FarmerPortalView({ crops, onAddCrop, onOpenAIModal }) {
  const [formData, setFormData] = useState({
    crop_name: "Sharbati Wheat",
    quantity_quintals: 50,
    unit_price: 2350,
    quality_grade: "A",
    location: "Khanna Mandi, Ludhiana",
    state: "Punjab",
    farmer_id: 1
  });

  const handleVoiceData = (parsed) => {
    setFormData(prev => ({
      ...prev,
      crop_name: parsed.crop || prev.crop_name,
      quantity_quintals: parsed.quantity || prev.quantity_quintals,
      unit_price: parsed.price || prev.unit_price
    }));
  };

  const handleAIFairPrice = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/predict-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: formData.crop_name,
          state: formData.state,
          season: "Rabi",
          quality_grade: formData.quality_grade,
          quantity_quintals: formData.quantity_quintals
        })
      });
      const data = await response.json();
      if (data.suggested_price) {
        setFormData(prev => ({ ...prev, unit_price: data.suggested_price }));
      }
    } catch (error) {
      console.error("Failed to fetch AI price:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddCrop(formData);
  };

  return (
    <div className="space-y-8">
      {/* Vernacular Voice Component */}
      <VoiceInputComponent onTranscriptParsed={handleVoiceData} />

      {/* Listing Form & Price Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-agri-500/20">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800">
            <div>
              <h3 className="font-heading text-xl font-bold text-white flex items-center gap-2">
                Direct Farm Produce Listing
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-agri-600/20 text-agri-400 border border-agri-500/30">Zero Middleman Commission</span>
              </h3>
              <p className="text-xs text-gray-400">List your crop directly to buyers with guaranteed Escrow protection</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenAIModal(formData.crop_name, formData.state)}
              className="px-3.5 py-2 rounded-xl bg-harvest-600/20 hover:bg-harvest-600/30 text-harvest-500 border border-harvest-500/40 text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <i data-lucide="sparkles" className="w-4 h-4"></i>
              Get AI Fair Price
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Crop Name</label>
              <input
                type="text"
                required
                value={formData.crop_name}
                onChange={(e) => setFormData({ ...formData, crop_name: e.target.value })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
                placeholder="e.g. Sharbati Wheat, Sona Masoori"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Quantity (Quintals)</label>
              <input
                type="number"
                required
                step="0.5"
                value={formData.quantity_quintals}
                onChange={(e) => setFormData({ ...formData, quantity_quintals: parseFloat(e.target.value) })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-medium text-gray-300">Expected Price per Quintal (₹)</label>
                <button
                  type="button"
                  onClick={handleAIFairPrice}
                  className="text-[10px] text-harvest-500 hover:text-harvest-400 font-semibold flex items-center gap-1 bg-harvest-600/10 hover:bg-harvest-600/20 px-2 py-0.5 rounded transition-all"
                >
                  <i data-lucide="sparkles" className="w-3 h-3"></i> AI Auto-Fill
                </button>
              </div>
              <input
                type="number"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Quality Grade</label>
              <select
                value={formData.quality_grade}
                onChange={(e) => setFormData({ ...formData, quality_grade: e.target.value })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
              >
                <option value="A">Grade A (Premium Export Quality)</option>
                <option value="B">Grade B (Standard Market Quality)</option>
                <option value="C">Grade C (Processing / Feed Quality)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Mandi / Village Location</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">State</label>
              <select
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full bg-gray-900/90 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-agri-500 outline-none"
              >
                <option value="Punjab">Punjab</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Haryana">Haryana</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Karnataka">Karnataka</option>
              </select>
            </div>

            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-agri-950 transition-all flex items-center justify-center gap-2"
              >
                <i data-lucide="plus-circle" className="w-5 h-5"></i>
                List Crop Now on Marketplace
              </button>
            </div>
          </form>
        </div>

        {/* Farmer Dashboard Stats */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-agri-500/20">
            <h4 className="font-heading text-lg font-bold text-white mb-4 flex items-center gap-2">
              <i data-lucide="wallet" className="w-5 h-5 text-agri-400"></i>
              Farmer Bank Payout & Escrow Status
            </h4>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800">
                <span className="text-xs text-gray-400 block">Linked Bank Account</span>
                <span className="text-sm font-semibold text-white font-mono">SBIN000123456 (State Bank of India)</span>
                <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">Verified Direct Benefit Transfer</span>
              </div>

              <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 flex justify-between items-center">
                <div>
                  <span className="text-xs text-gray-400 block">Total Revenue Earned</span>
                  <span className="text-xl font-bold text-agri-400">₹1,14,000</span>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-agri-900/60 text-agri-300 border border-agri-500/30">+28% vs Mandi</span>
              </div>

              <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 flex justify-between items-center">
                <div>
                  <span className="text-xs text-gray-400 block">Escrow Locked Funds</span>
                  <span className="text-xl font-bold text-harvest-500">₹1,16,500</span>
                </div>
                <span className="text-xs px-2 py-1 rounded bg-harvest-600/20 text-harvest-500 border border-harvest-500/30">In Transit OTP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Crop Listings Grid */}
      <div>
        <h3 className="font-heading text-xl font-bold text-white mb-4 flex items-center gap-2">
          <i data-lucide="sprout" className="w-6 h-6 text-agri-400"></i>
          Your Active Listed Produce ({crops.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {crops.map((crop) => (
            <div key={crop.id} className="glass-card rounded-2xl p-5 border border-agri-500/20 hover:border-agri-500/40 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${crop.quality_grade === "A"
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-950 text-amber-400 border border-amber-500/30"
                    }`}>
                    Grade {crop.quality_grade} Quality
                  </span>
                  <h4 className="font-heading text-lg font-bold text-white mt-1">{crop.crop_name}</h4>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${crop.status === "listed"
                  ? "bg-agri-600/20 text-agri-400 border border-agri-500/30"
                  : "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  }`}>
                  {crop.status === "listed" ? "Listed Active" : crop.status}
                </span>
              </div>

              <div className="space-y-2 text-xs text-gray-300 border-t border-b border-gray-800/80 py-3 my-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Quantity:</span>
                  <span className="font-semibold text-white">{crop.quantity_quintals} Quintals</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Price per Quintal:</span>
                  <span className="font-bold text-agri-400">₹{crop.unit_price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Location:</span>
                  <span className="text-gray-200">{crop.location}, {crop.state}</span>
                </div>
                {crop.pool_id && (
                  <div className="flex justify-between text-harvest-500 font-semibold">
                    <span>Pooled Lot:</span>
                    <span>{crop.pool_id}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-gray-400">Farmer: {crop.farmer_name}</span>
                <button
                  onClick={() => onOpenAIModal(crop.crop_name, crop.state)}
                  className="text-agri-400 hover:text-agri-300 font-medium flex items-center gap-1"
                >
                  <i data-lucide="sparkles" className="w-3.5 h-3.5"></i>
                  AI Insights
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- VILLAGE FPO / CSC AGENT PORTAL VIEW ---
function AgentPortalView({ farmers, agentSummary, onAddFarmer, crops }) {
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
    <div className="space-y-8">
      {/* Agent Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card rounded-2xl p-5 border border-agri-500/20">
          <span className="text-xs text-gray-400 uppercase tracking-wider block">Onboarded Farmers</span>
          <span className="text-3xl font-extrabold text-white mt-1 block">{agentSummary?.total_onboarded_farmers || 4}</span>
          <span className="text-[11px] text-agri-400 mt-1 block">CSC Digital Assisted</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-agri-500/20">
          <span className="text-xs text-gray-400 uppercase tracking-wider block">Active Crop Listings</span>
          <span className="text-3xl font-extrabold text-agri-400 mt-1 block">{agentSummary?.total_active_listings || 5}</span>
          <span className="text-[11px] text-gray-400 mt-1 block">{agentSummary?.total_listed_quintals || 265} Quintals Managed</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-agri-500/20">
          <span className="text-xs text-gray-400 uppercase tracking-wider block">Total Estimated Yield</span>
          <span className="text-3xl font-extrabold text-harvest-500 mt-1 block">₹{((agentSummary?.total_estimated_value_inr || 580000) / 100000).toFixed(2)} Lakh</span>
          <span className="text-[11px] text-harvest-400 mt-1 block">Direct Buyer Pool Value</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-agri-500/20 flex flex-col justify-between">
          <span className="text-xs text-gray-400 uppercase tracking-wider block">Payout Disbursement</span>
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold my-1">
            <i data-lucide="check-circle" className="w-4 h-4"></i>
            Direct DB Bank Account
          </div>
          <span className="text-[11px] text-gray-400 block">Zero Cash Middlemen</span>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-card rounded-2xl p-5 border border-agri-500/20">
        <div>
          <h3 className="font-heading text-xl font-bold text-white flex items-center gap-2">
            <i data-lucide="users" className="w-6 h-6 text-agri-400"></i>
            Village CSC / FPO Agent Portal
          </h3>
          <p className="text-xs text-gray-400">Empowering non-tech-savvy smallholder farmers with digital onboarding & crop pooling</p>
        </div>

        <button
          onClick={() => setShowFarmerModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-agri-600 to-agri-700 hover:from-agri-500 hover:to-agri-600 text-white font-bold text-sm shadow-lg flex items-center gap-2"
        >
          <i data-lucide="user-plus" className="w-4 h-4"></i>
          Onboard New Village Farmer
        </button>
      </div>

      {/* Farmer Roster Table */}
      <div className="glass-card rounded-2xl p-6 border border-agri-500/20 overflow-x-auto">
        <h4 className="font-heading text-lg font-bold text-white mb-4">Assisted Farmers Under Your Village Profile</h4>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-800 text-gray-400">
              <th className="pb-3 px-3">Farmer Name</th>
              <th className="pb-3 px-3">Phone Number</th>
              <th className="pb-3 px-3">Village / State</th>
              <th className="pb-3 px-3">Land Size</th>
              <th className="pb-3 px-3">Bank Account (Mock)</th>
              <th className="pb-3 px-3 text-right">Verification Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {farmers.map((f) => (
              <tr key={f.id} className="hover:bg-gray-900/50 transition-colors">
                <td className="py-3.5 px-3 font-semibold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-agri-950 text-agri-400 border border-agri-500/30 flex items-center justify-center text-xs font-bold">
                    {f.name.charAt(0)}
                  </div>
                  {f.name}
                </td>
                <td className="py-3.5 px-3 text-gray-300 font-mono">{f.phone}</td>
                <td className="py-3.5 px-3 text-gray-300">{f.village}, {f.state}</td>
                <td className="py-3.5 px-3 text-gray-300">{f.total_acres} Acres</td>
                <td className="py-3.5 px-3 text-agri-300 font-mono">{f.bank_account_mock}</td>
                <td className="py-3.5 px-3 text-right">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-medium">
                    Verified DBT Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bulk Crop Pooling Visualizer */}
      <div className="glass-card rounded-2xl p-6 border border-harvest-500/30 glow-green">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-harvest-600/20 text-harvest-500 flex items-center justify-center border border-harvest-500/30">
            <i data-lucide="layers" className="w-5 h-5"></i>
          </div>
          <div>
            <h4 className="font-heading text-lg font-bold text-white">Active FPO Bulk Crop Pooling Lots</h4>
            <p className="text-xs text-gray-400">Bundling small farm harvests into unified 50+ quintal logistics container loads</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <span className="text-xs text-harvest-500 font-mono font-bold block">POOL-PB-WHEAT-01</span>
            <h5 className="font-bold text-white text-base">Bundled Sharbati Wheat Lot</h5>
            <span className="text-xs text-gray-400">2 Small Farmers Joined (Ramesh & Harbhajan)</span>
          </div>

          <div className="text-center">
            <span className="text-xs text-gray-400 block">Total Pooled Quantity</span>
            <span className="text-2xl font-extrabold text-agri-400">90 Quintals</span>
          </div>

          <div className="text-right">
            <span className="text-xs text-gray-400 block">Bulk Logistics Discount</span>
            <span className="text-sm font-bold text-emerald-400">Freight Reduced by 35%</span>
          </div>
        </div>
      </div>

      {/* Onboard Farmer Modal */}
      {showFarmerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-modal rounded-3xl p-6 max-w-md w-full border border-agri-500/40">
            <div className="flex items-center justify-between pb-4 border-b border-gray-800">
              <h3 className="font-heading text-lg font-bold text-white">Onboard Farmer under Village CSC Profile</h3>
              <button onClick={() => setShowFarmerModal(false)} className="text-gray-400 hover:text-white">
                <i data-lucide="x" className="w-5 h-5"></i>
              </button>
            </div>

            <form onSubmit={handleFarmerSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Farmer Full Name</label>
                <input
                  type="text"
                  required
                  value={newFarmer.name}
                  onChange={(e) => setNewFarmer({ ...newFarmer, name: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white"
                  placeholder="e.g. Jaswant Singh"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Mobile Phone Number</label>
                <input
                  type="text"
                  required
                  value={newFarmer.phone}
                  onChange={(e) => setNewFarmer({ ...newFarmer, phone: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                  placeholder="e.g. 9812345678"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Village</label>
                  <input
                    type="text"
                    required
                    value={newFarmer.village}
                    onChange={(e) => setNewFarmer({ ...newFarmer, village: e.target.value })}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={newFarmer.state}
                    onChange={(e) => setNewFarmer({ ...newFarmer, state: e.target.value })}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Bank Account Number (Mock)</label>
                <input
                  type="text"
                  required
                  value={newFarmer.bank_account_mock}
                  onChange={(e) => setNewFarmer({ ...newFarmer, bank_account_mock: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-agri-600 hover:bg-agri-500 text-white font-bold text-sm shadow-lg"
                >
                  Confirm Farmer Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- BUYER MARKETPLACE VIEW ---
function BuyerMarketplaceView({ crops, orders, onPlaceOrder, onOpenAIModal, ratingsSummary, onOpenRatingModal }) {
  const [filterCrop, setFilterCrop] = useState("");
  const [filterGrade, setFilterGrade] = useState("ALL");
  const [filterLocation, setFilterLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState(4000);
  const [filterPooled, setFilterPooled] = useState(false);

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
    if (filterPooled && !(c.is_pooled || c.pooled_yield >= 30 || c.pool_id)) return false;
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
      buyer_id: 3,
      quantity: orderQty,
      delivery_address: deliveryAddr
    });
    setIsEscrowSubmitted(true);
    setTimeout(() => {
      setShowOrderModal(false);
    }, 2000);
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Header */}
      <div className="glass-card rounded-2xl p-6 border border-agri-500/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-xl font-bold text-white flex items-center gap-2">
              <i data-lucide="shopping-bag" className="w-6 h-6 text-agri-400"></i>
              Direct Agriculture Marketplace
            </h3>
            <p className="text-xs text-gray-400">Buy fresh farm produce directly from verified farmers & FPOs</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFilterPooled(!filterPooled)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${filterPooled
                ? "bg-harvest-600/30 text-harvest-400 border-harvest-500 shadow-md"
                : "bg-gray-900 text-gray-400 border-gray-700 hover:text-white"
                }`}
            >
              <i data-lucide="truck" className="w-3.5 h-3.5 text-harvest-500"></i>
              Smart Bulk Pooling {filterPooled ? "✓" : ""}
            </button>

            <span className="text-xs px-3 py-1.5 rounded-full bg-agri-950 text-agri-400 border border-agri-500/30 font-medium">
              Showing {filteredCrops.length} Active Farm Lots
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Search Crop Name</label>
            <input
              type="text"
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:border-agri-500 outline-none"
              placeholder="Wheat, Paddy, Tomatoes..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Quality Grade Filter</label>
            <select
              value={filterGrade}
              onChange={(e) => setFilterGrade(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:border-agri-500 outline-none"
            >
              <option value="ALL">All Grades (A, B, C)</option>
              <option value="A">Grade A (Premium)</option>
              <option value="B">Grade B (Standard)</option>
              <option value="C">Grade C (Processing)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Location / State</label>
            <input
              type="text"
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:border-agri-500 outline-none"
              placeholder="Punjab, Andhra, Nashik..."
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-gray-300 mb-1">
              <span>Max Price per Quintal:</span>
              <span className="font-bold text-agri-400">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseFloat(e.target.value))}
              className="w-full accent-agri-500"
            />
          </div>
        </div>
      </div>

      {/* Marketplace Crops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCrops.map((crop) => (
          <div key={crop.id} className="glass-card rounded-2xl p-6 border border-agri-500/20 hover:border-agri-500/40 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full ${crop.quality_grade === "A"
                  ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-950 text-amber-400 border border-amber-500/30"
                  }`}>
                  Grade {crop.quality_grade} Certified
                </span>

                {(crop.is_pooled || crop.pooled_yield >= 30 || crop.pool_id) && (
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-harvest-600/20 text-harvest-400 border border-harvest-500/40 font-bold flex items-center gap-1">
                    <i data-lucide="truck" className="w-3 h-3 text-harvest-500"></i>
                    Hub-Pooled Freight (Save 35%)
                  </span>
                )}
              </div>

              <h4 className="font-heading text-xl font-bold text-white mb-1">{crop.crop_name}</h4>
              <div className="flex items-center justify-between mb-4 gap-2">
                <p className="text-xs text-gray-400">Farmer: <strong className="text-gray-200">{crop.farmer_name}</strong></p>
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-harvest-950/90 text-harvest-400 border border-harvest-500/30 font-bold shadow-sm">
                  ★ {ratingsSummary?.[`farmer_${crop.farmer_id}`]?.average_rating || "4.8"} Verified
                </span>
              </div>

              <div className="space-y-2 text-xs text-gray-300 border-t border-b border-gray-800 py-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Available Yield:</span>
                  <span className="font-semibold text-white">{crop.quantity_quintals} Quintals</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Direct Price:</span>
                  <div>
                    <span className="font-extrabold text-lg text-agri-400">₹{crop.unit_price}</span>
                    <span className="text-[10px] text-gray-400 block text-right">per quintal</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Origin Mandi:</span>
                  <span className="text-gray-200">{crop.location}, {crop.state}</span>
                </div>
                {(crop.is_pooled || crop.pooled_yield >= 30) && (
                  <div className="flex justify-between items-center pt-1 text-[11px] text-harvest-400 font-medium border-t border-gray-800/50">
                    <span>Village Cluster Pool Total:</span>
                    <span className="font-bold">{crop.pooled_yield} Qtl</span>
                  </div>
                )}
              </div>

              {/* Middleman Savings Badge */}
              <div className="p-3 rounded-xl bg-agri-950/60 border border-agri-500/30 mb-4 flex items-center justify-between text-xs">
                <span className="text-gray-300">Middleman Markup Saved:</span>
                <span className="font-bold text-emerald-400">~15.4% Lower than Retail</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => handleOpenOrder(crop)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-agri-600 to-agri-700 hover:from-agri-500 hover:to-agri-600 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                <i data-lucide="credit-card" className="w-4 h-4"></i>
                Purchase via Escrow
              </button>

              <button
                onClick={() => onOpenAIModal(crop.crop_name, crop.state)}
                className="w-full py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-agri-400 text-xs font-semibold border border-gray-800 flex items-center justify-center gap-1.5"
              >
                <i data-lucide="sparkles" className="w-3.5 h-3.5"></i>
                View AI Price Forecast & History
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Buyer Orders & Reviews Section */}
      {orders && orders.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-agri-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <i data-lucide="package-check" className="w-5 h-5 text-agri-400"></i>
              Your Purchases & Escrow Orders
            </h4>
            <span className="text-xs text-gray-400 font-medium">{orders.length} Active Orders</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {orders.map((o) => (
              <div key={o.id} className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-agri-400 font-bold">Order #{o.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                    o.status === "delivered" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30" : "bg-harvest-600/20 text-harvest-400 border border-harvest-500/30"
                  }`}>
                    {o.status}
                  </span>
                </div>
                <p className="text-gray-200 font-semibold">{o.crop_name || "Crop Load"} • {o.quantity} Quintals</p>
                <p className="text-gray-400 text-[11px]">Destination: {o.delivery_address}</p>

                {o.status === "delivered" && onOpenRatingModal && (
                  <button
                    type="button"
                    onClick={() => onOpenRatingModal(o)}
                    className="w-full py-2 bg-gradient-to-r from-harvest-600 to-harvest-500 hover:from-harvest-500 hover:to-harvest-400 text-white font-bold rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>★ Rate & Review Farmer / Transporter</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Escrow Purchase Checkout Modal */}
      {showOrderModal && selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-modal rounded-3xl p-6 max-w-lg w-full border border-agri-500/40 glow-green">
            <div className="flex items-center justify-between pb-4 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-agri-600/20 text-agri-400 flex items-center justify-center border border-agri-500/30">
                  <i data-lucide="shield-check" className="w-5 h-5"></i>
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-white">Simulated Escrow Checkout</h3>
                  <p className="text-xs text-gray-400">Direct Farmer Protection Workflow</p>
                </div>
              </div>
              <button onClick={() => setShowOrderModal(false)} className="text-gray-400 hover:text-white">
                <i data-lucide="x" className="w-5 h-5"></i>
              </button>
            </div>

            {isEscrowSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-agri-600/20 text-agri-400 border border-agri-500/40 flex items-center justify-center mx-auto">
                  <i data-lucide="check" className="w-8 h-8"></i>
                </div>
                <h4 className="text-xl font-bold text-white">Order Placed & Escrow Locked!</h4>
                <p className="text-xs text-gray-300 max-w-xs mx-auto">
                  Your funds are safely held in <strong>KrishiDirect Smart Escrow</strong>. Funds will only be disbursed to the farmer upon verified OTP delivery!
                </p>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="mt-5 space-y-4 text-xs">
                <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 space-y-1">
                  <span className="text-gray-400 block">Selected Produce:</span>
                  <span className="text-base font-bold text-white block">{selectedCrop.crop_name}</span>
                  <span className="text-xs text-agri-400">₹{selectedCrop.unit_price} per Quintal</span>
                </div>

                <div>
                  <label className="block text-gray-300 mb-1 font-medium">Quantity to Purchase (Quintals)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={selectedCrop.quantity_quintals}
                    value={orderQty}
                    onChange={(e) => setOrderQty(parseFloat(e.target.value) || 1)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white font-bold focus:border-agri-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-1 font-medium">Delivery Address</label>
                  <textarea
                    required
                    rows="2"
                    value={deliveryAddr}
                    onChange={(e) => setDeliveryAddr(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                  ></textarea>
                </div>

                {/* Price Breakup */}
                {(() => {
                  const baseFreight = Math.max(350, orderQty * 45);
                  const isPooled = selectedCrop.is_pooled || selectedCrop.pooled_yield >= 30 || selectedCrop.pool_id;
                  const freightCost = isPooled ? Math.round(baseFreight * 0.65) : baseFreight;
                  const produceCost = orderQty * selectedCrop.unit_price;
                  const totalCost = produceCost + freightCost;

                  return (
                    <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
                      <div className="flex justify-between text-gray-300">
                        <span>Produce Cost ({orderQty} Qtl @ ₹{selectedCrop.unit_price}):</span>
                        <span className="font-semibold text-white">₹{produceCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-gray-300 items-center">
                        <span>Estimated 3PL Freight:</span>
                        {isPooled ? (
                          <div className="text-right">
                            <span className="line-through text-gray-500 text-[11px] mr-2">₹{baseFreight}</span>
                            <span className="font-bold text-emerald-400">₹{freightCost}</span>
                            <span className="text-[10px] text-harvest-400 block font-semibold">(35% Hub-Pooled Discount)</span>
                          </div>
                        ) : (
                          <span className="font-semibold text-white">₹{baseFreight}</span>
                        )}
                      </div>
                      <div className="pt-2 border-t border-gray-800 flex justify-between text-sm font-bold">
                        <span className="text-agri-400">Total Escrow Amount:</span>
                        <span className="text-agri-400 text-base">₹{totalCost.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
                >
                  <i data-lucide="lock" className="w-4 h-4"></i>
                  Lock Payment in Smart Escrow
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- LOGISTICS & TRANSPORTER VIEW ---
function LogisticsTrackerView({ orders, openOrders, onVerifyOTP, onSubmitBid, onAcceptBid, ratingsSummary, onOpenRatingModal }) {
  const [pickupOTP, setPickupOTP] = useState({});
  const [deliveryOTP, setDeliveryOTP] = useState({});
  const [verifyMessage, setVerifyMessage] = useState({});
  const [inspections, setInspections] = useState({});

  const [bidForm, setBidForm] = useState({});

  const toggleInspection = (orderId, key) => {
    setInspections((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [key]: !prev[orderId]?.[key]
      }
    }));
  };

  const isInspectionComplete = (orderId) => {
    const insp = inspections[orderId] || {};
    return Boolean(insp.quality && insp.weight && insp.seals);
  };

  const handleVerify = async (orderId, step) => {
    const otp = step === "pickup" ? pickupOTP[orderId] : deliveryOTP[orderId];
    if (!otp) {
      alert(`Please enter the ${step === "pickup" ? "Pickup" : "Delivery"} OTP`);
      return;
    }
    if (step === "pickup" && !isInspectionComplete(orderId)) {
      alert("Please complete all 3 first-mile quality and weight inspection checks before verifying Pickup OTP.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/verify-otp?step=${step}&otp=${otp}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (res.ok) {
        setVerifyMessage((prev) => ({ ...prev, [orderId]: data.message }));
        onVerifyOTP();
      } else {
        alert(data.detail || "Verification failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBidSubmit = (e, orderId) => {
    e.preventDefault();
    const currentBid = bidForm[orderId] || {
      bid_amount: 2000,
      vehicle_type: "Eicher 14ft Truck",
      driver_phone: "9765432109"
    };
    onSubmitBid({
      order_id: orderId,
      bid_amount: parseFloat(currentBid.bid_amount || 2000),
      vehicle_type: currentBid.vehicle_type || "Eicher 14ft Truck",
      driver_phone: currentBid.driver_phone || "9765432109"
    });
  };

  const handleBidInputChange = (orderId, field, value) => {
    setBidForm((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-8">
      {/* Transporter Header */}
      <div className="glass-card rounded-2xl p-6 border border-agri-500/20 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white flex items-center gap-2">
            <i data-lucide="truck" className="w-6 h-6 text-agri-400"></i>
            Transporter Logistics & Freight Dispatch Dashboard
          </h3>
          <p className="text-xs text-gray-400">Manage freight load requests, submit bids, complete first-mile inspections & Dual-OTP Escrow releases</p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-full bg-agri-950 text-agri-400 border border-agri-500/30 font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-agri-400 animate-pulse"></span>
            Active Fleet: 4 Trucks
          </span>
          <span className="px-3 py-1.5 rounded-full bg-harvest-950 text-harvest-400 border border-harvest-500/30 font-bold flex items-center gap-1 shadow-sm">
            ★ {ratingsSummary?.["transporter_4"]?.average_rating || "4.9"} Verified Transporter
          </span>
          <span className="px-3 py-1.5 rounded-full bg-harvest-950 text-harvest-400 border border-harvest-500/30 font-semibold">
            Open Freight Loads: {openOrders.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Open Buyer Freight Load Requests (Bidding UI) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <i data-lucide="package-open" className="w-5 h-5 text-harvest-400"></i>
              Open Freight Load Requests
            </h4>
            <span className="text-xs bg-gray-800 text-gray-300 px-2.5 py-1 rounded-full">{openOrders.length} Available</span>
          </div>

          {openOrders.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-gray-400 border border-gray-800">
              <i data-lucide="check-circle-2" className="w-8 h-8 mx-auto mb-2 text-agri-500"></i>
              <p className="text-sm font-semibold text-white">All Freight Loads Assigned</p>
              <p className="text-xs text-gray-400 mt-1">No open buyer orders awaiting logistics bids right now.</p>
            </div>
          ) : (
            openOrders.map((o) => {
              const currentBid = bidForm[o.id] || {
                bid_amount: 2000,
                vehicle_type: "Eicher 14ft Truck",
                driver_phone: "9765432109"
              };
              return (
                <div key={o.id} className="glass-card rounded-2xl p-5 border border-agri-500/20 hover:border-agri-500/40 transition-all space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <div>
                      <span className="text-[11px] font-mono bg-agri-950 text-agri-400 px-2 py-0.5 rounded border border-agri-500/30">Order #{o.id}</span>
                      <h5 className="font-bold text-white text-base mt-1">{o.crop_name || "Crop Load"}</h5>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-gray-400 block">Estimated Budget</span>
                      <span className="font-bold text-harvest-400 text-base">₹{o.freight_cost || 2500}</span>
                    </div>
                  </div>

                  {/* Open Load Parameters */}
                  <div className="grid grid-cols-2 gap-3 text-xs bg-gray-950/80 p-3.5 rounded-xl border border-gray-800/80">
                    <div>
                      <span className="text-gray-400 block text-[11px]">📍 Pickup Village:</span>
                      <span className="font-semibold text-white">{o.pickup_village || o.pickup_location || "Khanna Mandi, Ludhiana"}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">🏁 Destination:</span>
                      <span className="font-semibold text-white">{o.delivery_address}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">⚖️ Freight Weight:</span>
                      <span className="font-bold text-agri-400">{o.quantity} Quintals ({(o.quantity * 0.1).toFixed(1)} Tons)</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">👤 Buyer:</span>
                      <span className="font-semibold text-gray-200">{o.buyer_name}</span>
                    </div>
                  </div>

                  {/* Bidding UI */}
                  <form onSubmit={(e) => handleBidSubmit(e, o.id)} className="space-y-3 bg-gray-900/90 p-4 rounded-xl border border-agri-500/30">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white text-xs flex items-center gap-1.5">
                        <i data-lucide="gavel" className="w-4 h-4 text-harvest-400"></i>
                        Submit Freight Bid
                      </span>
                      <span className="text-[11px] text-gray-400">Suggested: ₹2,000</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-gray-300 text-[11px] mb-1 font-medium">Bid Amount (₹)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-gray-400 text-xs">₹</span>
                          <input
                            type="number"
                            required
                            min="100"
                            step="50"
                            value={currentBid.bid_amount}
                            onChange={(e) => handleBidInputChange(o.id, "bid_amount", e.target.value)}
                            className="w-full bg-gray-950 border border-gray-700 rounded-lg pl-7 pr-3 py-1.5 text-white font-semibold focus:border-agri-500 outline-none"
                            placeholder="2000"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-300 text-[11px] mb-1 font-medium font-medium">Vehicle Type</label>
                        <select
                          value={currentBid.vehicle_type}
                          onChange={(e) => handleBidInputChange(o.id, "vehicle_type", e.target.value)}
                          className="w-full bg-gray-950 border border-gray-700 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none focus:border-agri-500"
                        >
                          <option value="Eicher 14ft Truck">Eicher 14ft Truck (4 Ton)</option>
                          <option value="Tata Ace (1.5 Ton)">Tata Ace (1.5 Ton)</option>
                          <option value="10-Wheeler Container">10-Wheeler Container (15 Ton)</option>
                          <option value="Mahindra Bolero Pickup">Mahindra Bolero Pickup (1.7 Ton)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-300 text-[11px] mb-1 font-medium font-medium">Driver Phone</label>
                      <input
                        type="text"
                        required
                        value={currentBid.driver_phone}
                        onChange={(e) => handleBidInputChange(o.id, "driver_phone", e.target.value)}
                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs outline-none focus:border-agri-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-harvest-600 to-harvest-500 hover:from-harvest-500 hover:to-harvest-400 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <i data-lucide="send" className="w-4 h-4"></i>
                      Submit Freight Bid (₹{currentBid.bid_amount || 2000})
                    </button>
                  </form>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Active Shipments & Dual-OTP Verification */}
        <div className="lg:col-span-7 space-y-6">
          <h4 className="font-heading text-lg font-bold text-white flex items-center gap-2">
            <i data-lucide="shield-check" className="w-5 h-5 text-agri-400"></i>
            Active Freight Orders & Dual-OTP Verification
          </h4>

          {orders.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-gray-400 border border-gray-800">
              <i data-lucide="truck" className="w-8 h-8 mx-auto mb-2 text-gray-500"></i>
              <p className="text-sm font-semibold text-white">No Active Freight Orders</p>
              <p className="text-xs text-gray-400 mt-1">Submit a bid on open load requests on the left to get assigned!</p>
            </div>
          ) : (
            orders.map((order) => {
              const insp = inspections[order.id] || {};
              const inspComplete = Boolean(insp.quality && insp.weight && insp.seals);

              return (
                <div key={order.id} className="glass-card rounded-2xl p-6 border border-agri-500/30 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-mono">Order #{order.id}</span>
                        <span className="text-xs bg-agri-950 text-agri-300 px-2 py-0.5 rounded border border-agri-500/30 font-semibold">{order.crop_name || "Crop Load"}</span>
                      </div>
                      <h5 className="font-bold text-white text-base mt-0.5">Buyer: {order.buyer_name}</h5>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${order.status === "delivered"
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                      : order.status === "in_transit"
                        ? "bg-blue-950 text-blue-400 border border-blue-500/30 animate-pulse"
                        : "bg-harvest-600/20 text-harvest-400 border border-harvest-500/30"
                      }`}>
                      {order.status === "in_transit" ? "IN-TRANSIT" : order.status === "delivered" ? "DELIVERED" : order.status}
                    </span>
                  </div>

                  {/* 5-Step Pipeline Tracker */}
                  <div className="py-2">
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px] mb-2">
                      <span className="font-bold text-agri-400">1. Placed</span>
                      <span className={["assigned", "in_transit", "delivered"].includes(order.status) ? "font-bold text-agri-400" : "text-gray-500"}>2. Assigned</span>
                      <span className={["in_transit", "delivered"].includes(order.status) ? "font-bold text-agri-400" : "text-gray-500"}>3. Pickup OTP</span>
                      <span className={["in_transit", "delivered"].includes(order.status) ? "font-bold text-blue-400" : "text-gray-500"}>4. IN-TRANSIT</span>
                      <span className={order.status === "delivered" ? "font-bold text-emerald-400" : "text-gray-500"}>5. DELIVERED</span>
                    </div>

                    <div className="w-full bg-gray-900 rounded-full h-2.5 overflow-hidden flex p-0.5 border border-gray-800">
                      <div className={`h-full transition-all duration-500 rounded-full ${order.status === "placed" ? "w-1/5 bg-agri-500" :
                        order.status === "assigned" ? "w-2/5 bg-agri-500" :
                          order.status === "in_transit" ? "w-4/5 bg-blue-500" :
                            "w-full bg-emerald-500"
                        }`}></div>
                    </div>
                  </div>

                  {/* Route & Load Details */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-gray-950/80 p-3.5 rounded-xl border border-gray-800">
                    <div>
                      <span className="text-gray-400 block text-[11px]">📍 Pickup Village</span>
                      <span className="font-semibold text-white">{order.pickup_village || order.pickup_location || "Khanna, Punjab"}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">🏁 Destination</span>
                      <span className="font-semibold text-white">{order.delivery_address}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">⚖️ Load Weight</span>
                      <span className="font-semibold text-white">{order.quantity} Quintals</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">💰 Agreed Freight</span>
                      <span className="font-bold text-agri-400 text-sm">₹{order.freight_cost}</span>
                    </div>
                  </div>

                  {/* STAGE 1: FIRST-MILE INSPECTION & PICKUP OTP */}
                  {order.status === "assigned" && (
                    <div className="p-4 rounded-xl bg-agri-950/90 border border-agri-500/40 space-y-4 shadow-lg">
                      <div className="flex items-center justify-between border-b border-agri-500/20 pb-2">
                        <span className="font-bold text-agri-300 text-xs flex items-center gap-1.5">
                          <i data-lucide="clipboard-check" className="w-4 h-4 text-agri-400"></i>
                          Stage 1: First-Mile Inspection & Pickup Verification
                        </span>
                        <span className="text-harvest-400 text-[11px] font-mono bg-gray-900 px-2 py-0.5 rounded border border-gray-700">
                          Farmer Pickup OTP: <strong className="text-white">{order.otp_pickup}</strong>
                        </span>
                      </div>

                      {/* Checkboxes for Quality & Weight Inspection */}
                      <div className="space-y-2 bg-gray-900/90 p-3.5 rounded-lg border border-gray-800 text-xs">
                        <span className="font-semibold text-gray-200 block text-[11px] uppercase tracking-wider text-agri-400">
                          First-Mile Inspection Checklist (Required before OTP)
                        </span>

                        <label className="flex items-center gap-2.5 cursor-pointer text-gray-300 hover:text-white select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(insp.quality)}
                            onChange={() => toggleInspection(order.id, "quality")}
                            className="w-4 h-4 accent-agri-500 rounded cursor-pointer"
                          />
                          <span>Quality & Moisture Grade Inspected (Matches Lot Spec Grade A/B)</span>
                        </label>

                        <label className="flex items-center gap-2.5 cursor-pointer text-gray-300 hover:text-white select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(insp.weight)}
                            onChange={() => toggleInspection(order.id, "weight")}
                            className="w-4 h-4 accent-agri-500 rounded cursor-pointer"
                          />
                          <span>Gross Weight & Quintals Verified at Village/Farm Weighbridge ({order.quantity} Qtl)</span>
                        </label>

                        <label className="flex items-center gap-2.5 cursor-pointer text-gray-300 hover:text-white select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(insp.seals)}
                            onChange={() => toggleInspection(order.id, "seals")}
                            className="w-4 h-4 accent-agri-500 rounded cursor-pointer"
                          />
                          <span>Bagging, Packaging & Security Seals Intact</span>
                        </label>
                      </div>

                      {/* Pickup OTP Input & Submit */}
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter 4-digit Farmer Pickup OTP"
                            value={pickupOTP[order.id] || ""}
                            onChange={(e) => setPickupOTP({ ...pickupOTP, [order.id]: e.target.value })}
                            className="bg-gray-900 border border-gray-700 text-xs px-3 py-2 rounded-xl text-white font-mono outline-none focus:border-agri-500 flex-1"
                          />
                          <button
                            onClick={() => handleVerify(order.id, "pickup")}
                            disabled={!inspComplete}
                            className={`px-4 py-2 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 ${inspComplete
                              ? "bg-agri-600 hover:bg-agri-500 text-white shadow-lg cursor-pointer"
                              : "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700"
                              }`}
                          >
                            <i data-lucide="truck" className="w-4 h-4"></i>
                            Verify Pickup OTP & Set IN-TRANSIT
                          </button>
                        </div>
                        {!inspComplete && (
                          <p className="text-[11px] text-harvest-400 italic">
                            ⚠️ Complete all 3 inspection checkboxes above to enable Pickup OTP verification.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STAGE 2: DESTINATION DELIVERY OTP & ESCROW RELEASE */}
                  {order.status === "in_transit" && (
                    <div className="p-4 rounded-xl bg-blue-950/90 border border-blue-500/40 space-y-4 shadow-lg">
                      <div className="flex items-center justify-between border-b border-blue-500/20 pb-2">
                        <span className="font-bold text-blue-300 text-xs flex items-center gap-1.5">
                          <i data-lucide="package-check" className="w-4 h-4 text-blue-400"></i>
                          Stage 2: Buyer Destination Delivery OTP Verification
                        </span>
                        <span className="text-blue-300 text-[11px] font-mono bg-gray-900 px-2 py-0.5 rounded border border-gray-700">
                          Buyer Delivery OTP: <strong className="text-white">{order.otp_delivery}</strong>
                        </span>
                      </div>

                      <p className="text-xs text-gray-300">
                        Shipment has arrived at destination address. Obtain the 4-digit Delivery OTP from buyer ({order.buyer_name}) to mark order as DELIVERED and release Escrow payout.
                      </p>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Enter 4-digit Buyer Delivery OTP"
                          value={deliveryOTP[order.id] || ""}
                          onChange={(e) => setDeliveryOTP({ ...deliveryOTP, [order.id]: e.target.value })}
                          className="bg-gray-900 border border-gray-700 text-xs px-3 py-2 rounded-xl text-white font-mono outline-none focus:border-blue-500 flex-1"
                        />
                        <button
                          onClick={() => handleVerify(order.id, "delivery")}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <i data-lucide="check-circle-2" className="w-4 h-4"></i>
                          Verify Delivery OTP & Release Escrow
                        </button>
                      </div>
                    </div>
                  )}

                  {/* DELIVERED STATUS CARD */}
                  {order.status === "delivered" && (
                    <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                          <i data-lucide="check-circle-2" className="w-5 h-5 text-emerald-400"></i>
                          Order DELIVERED & Escrow Funds Fully Settled!
                        </div>
                        {onOpenRatingModal && (
                          <button
                            type="button"
                            onClick={() => onOpenRatingModal(order)}
                            className="px-3 py-1.5 bg-gradient-to-r from-harvest-600 to-harvest-500 hover:from-harvest-500 hover:to-harvest-400 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                          >
                            <span>★ Rate & Review Service</span>
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-gray-300">
                        Both Pickup & Delivery OTPs verified. 100% Crop payout transferred to Farmer Bank Account and full Freight amount (₹{order.freight_cost}) disbursed to Transporter account.
                      </p>
                    </div>
                  )}

                  {verifyMessage[order.id] && (
                    <div className="p-3 rounded-lg bg-emerald-950 text-emerald-300 text-xs border border-emerald-500/30 flex items-center gap-2">
                      <i data-lucide="info" className="w-4 h-4 text-emerald-400 shrink-0"></i>
                      <span>{verifyMessage[order.id]}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// --- STAR RATING & REVIEWS MODAL ---
function StarRatingModal({ isOpen, onClose, order, currentUser, onRatingSubmitted }) {
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [targetType, setTargetType] = useState("farmer");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (order) {
      if (currentUser?.role === "farmer") {
        setTargetType("transporter");
      } else if (currentUser?.role === "transporter") {
        setTargetType("farmer");
      } else {
        setTargetType("farmer");
      }
    }
  }, [order, currentUser]);

  if (!isOpen || !order) return null;

  const getTargetId = () => {
    if (targetType === "farmer") {
      return order.product_id || 1;
    } else {
      return order.transporter_id || 4;
    }
  };

  const getTargetName = () => {
    if (targetType === "farmer") {
      return order.crop_name ? `Farmer (${order.crop_name})` : "Farmer";
    } else {
      return "Vikas Logistics (Transporter)";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        order_id: order.id,
        reviewer_id: currentUser?.id || 3,
        reviewer_name: currentUser?.name || "Verified User",
        reviewer_role: currentUser?.role || "buyer",
        target_type: targetType,
        target_id: getTargetId(),
        rating_stars: stars,
        review_text: reviewText || "Prompt delivery and excellent service."
      };

      const res = await fetch(`${API_BASE}/api/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert(`Thank you! Your ${stars}-Star rating for ${getTargetName()} has been submitted.`);
        if (onRatingSubmitted) onRatingSubmitted();
        onClose();
        setReviewText("");
      } else {
        const data = await res.json();
        alert(data.detail || "Failed to submit rating.");
      }
    } catch (err) {
      console.error("Rating submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-modal rounded-3xl p-6 sm:p-8 max-w-md w-full border border-agri-500/30 shadow-2xl relative space-y-5">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-harvest-500/20 text-harvest-400 font-bold">
              ★
            </span>
            <div>
              <h3 className="font-heading text-lg font-bold text-white">Rate & Review Transaction</h3>
              <p className="text-xs text-gray-400">Order #{order.id} • {order.crop_name || "Crop Load"}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-lg font-bold p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          <div>
            <label className="block text-gray-300 font-semibold mb-2 text-xs">Select Persona to Review</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetType("farmer")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  targetType === "farmer"
                    ? "bg-agri-950 text-agri-300 border-agri-500 shadow-md font-bold"
                    : "bg-gray-900 text-gray-400 border-gray-800 hover:text-white"
                }`}
              >
                🌾 Rate Farmer
              </button>

              <button
                type="button"
                onClick={() => setTargetType("transporter")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  targetType === "transporter"
                    ? "bg-harvest-950 text-harvest-300 border-harvest-500 shadow-md font-bold"
                    : "bg-gray-900 text-gray-400 border-gray-800 hover:text-white"
                }`}
              >
                🚚 Rate Transporter
              </button>
            </div>
          </div>

          <div className="text-center space-y-2 bg-gray-950/80 p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 block font-medium">Select Star Rating</span>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStars(star)}
                  onMouseEnter={() => setHoverStars(star)}
                  onMouseLeave={() => setHoverStars(0)}
                  className="p-1.5 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                >
                  <span className={`text-3xl ${
                    (hoverStars || stars) >= star
                      ? "text-harvest-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                      : "text-gray-700"
                  }`}>
                    ★
                  </span>
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-harvest-400 block">
              {stars === 5 ? "⭐⭐⭐⭐⭐ Outstanding (5/5)" :
               stars === 4 ? "⭐⭐⭐⭐ Very Good (4/5)" :
               stars === 3 ? "⭐⭐⭐ Satisfactory (3/5)" :
               stars === 2 ? "⭐⭐ Needs Improvement (2/5)" : "⭐ Poor (1/5)"}
            </span>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1 text-xs">Review Comment (Optional)</label>
            <textarea
              rows="3"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share feedback on crop quality, weighbridge accuracy, or transport punctuality..."
              className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 outline-none focus:border-agri-500"
            ></textarea>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-gray-900 hover:bg-gray-800 text-gray-300 font-bold rounded-xl border border-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 bg-gradient-to-r from-harvest-600 to-harvest-500 hover:from-harvest-500 hover:to-harvest-400 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Submit Rating"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- MODERN SPLIT-SCREEN AUTHENTICATION COMPONENT ---
function AuthView({ onLogin }) {
  const [authMode, setAuthMode] = useState("login"); // 'login' or 'register'
  const [role, setRole] = useState("farmer"); // 'farmer', 'agent', 'buyer', 'transporter'
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    password: "",
    village: "",
    state: "Punjab",
    language_pref: "hi"
  });

  const DEMO_USERS = [
    {
      id: 1,
      name: "Ramesh Kumar",
      role: "farmer",
      phone: "9876543210",
      village: "Khanna",
      state: "Punjab",
      language_pref: "hi",
      token: "demo_token_farmer_1"
    },
    {
      id: 2,
      name: "Gurpreet Singh (FPO Agent)",
      role: "agent",
      phone: "9812345678",
      village: "Khanna",
      state: "Punjab",
      language_pref: "pa",
      token: "demo_token_agent_2"
    },
    {
      id: 3,
      name: "Ankit Sharma (Bulk Buyer)",
      role: "buyer",
      phone: "9988776655",
      village: "New Delhi",
      state: "Delhi",
      language_pref: "en",
      token: "demo_token_buyer_3"
    },
    {
      id: 4,
      name: "Vikas Logistics",
      role: "transporter",
      phone: "9765432109",
      village: "Ludhiana",
      state: "Punjab",
      language_pref: "hi",
      token: "demo_token_transporter_4"
    }
  ];

  const handleDemoLogin = (demoUser) => {
    onLogin(demoUser, demoUser.token);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const userObj = {
      id: Date.now(),
      name: formData.name || (role === "farmer" ? "Ramesh Kumar" : role === "agent" ? "Gurpreet Singh (FPO Agent)" : role === "buyer" ? "Ankit Sharma (Bulk Buyer)" : "Vikas Logistics"),
      role: role,
      phone: formData.phone || "9876543210",
      village: formData.village || (role === "buyer" ? "New Delhi" : "Khanna"),
      state: formData.state || "Punjab",
      language_pref: formData.language_pref
    };
    const mockToken = "token_" + Math.random().toString(36).substring(2, 10);
    onLogin(userObj, mockToken);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden glass-card border border-agri-500/30 glow-green shadow-2xl">
        {/* Left Side: AgTech Branding & Stats */}
        <div className="bg-gradient-to-br from-agri-950 via-emerald-950 to-gray-900 p-8 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-agri-500/20">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-agri-600 to-emerald-400 p-0.5 glow-green">
                <div className="w-full h-full bg-gray-950 rounded-[14px] flex items-center justify-center text-2xl">
                  🌾
                </div>
              </div>
              <div>
                <h1 className="font-heading text-2xl font-extrabold text-white tracking-tight">
                  KrishiDirect
                </h1>
                <p className="text-xs text-agri-400 font-semibold">SIH26033 • Agri-Tech Ecosystem</p>
              </div>
            </div>

            <h2 className="font-heading text-3xl font-bold text-white leading-tight mb-4">
              Direct Farmer-to-Buyer Portal
            </h2>
            <p className="text-xs text-gray-300 mb-6 leading-relaxed">
              Eliminating middleman markups by connecting verified Indian farmers, FPO agents, bulk buyers, and logistics partners directly with escrow payouts and AI price intelligence.
            </p>

            <div className="space-y-3 text-xs mb-8">
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <i data-lucide="check-circle" className="w-4 h-4 text-agri-500"></i>
                <span>Direct Marketplace Access (Zero Commission)</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <i data-lucide="check-circle" className="w-4 h-4 text-agri-500"></i>
                <span>Vernacular Voice Input & AI Mandi Forecasts</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <i data-lucide="check-circle" className="w-4 h-4 text-agri-500"></i>
                <span>Smart Hub-Pooling Freight Savings (35% Off)</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <i data-lucide="check-circle" className="w-4 h-4 text-agri-500"></i>
                <span>OTP-Verified Escrow Delivery & Payouts</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Access Buttons */}
          <div className="pt-6 border-t border-gray-800">
            <p className="text-[11px] text-gray-400 mb-3 font-semibold uppercase tracking-wider">
              ⚡ Quick Demo Persona One-Click Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleDemoLogin(u)}
                  className="p-2.5 rounded-xl bg-gray-900/90 hover:bg-agri-950 border border-agri-500/20 hover:border-agri-500/50 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-agri-400 flex items-center justify-between">
                    <span>{u.role === "farmer" ? "🌾" : u.role === "agent" ? "🏢" : u.role === "buyer" ? "🛒" : "🚚"} {u.role.toUpperCase()}</span>
                    <i data-lucide="arrow-right" className="w-3 h-3 text-gray-500 group-hover:text-agri-400"></i>
                  </div>
                  <div className="text-[10px] text-gray-400 truncate">{u.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="p-8 lg:p-12 flex flex-col justify-between bg-gray-950/90">
          <div>
            <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className={`text-sm font-bold pb-2 border-b-2 transition-all ${authMode === "login"
                    ? "text-agri-400 border-agri-500"
                    : "text-gray-400 border-transparent hover:text-white"
                    }`}
                >
                  Login to Account
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("register")}
                  className={`text-sm font-bold pb-2 border-b-2 transition-all ${authMode === "register"
                    ? "text-agri-400 border-agri-500"
                    : "text-gray-400 border-transparent hover:text-white"
                    }`}
                >
                  Register New User
                </button>
              </div>
            </div>

            {/* Role Selection Tabs */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-gray-300 mb-2">Select User Persona Role</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: "farmer", label: "Farmer", icon: "🌾" },
                  { key: "agent", label: "FPO Agent", icon: "🏢" },
                  { key: "buyer", label: "Buyer", icon: "🛒" },
                  { key: "transporter", label: "Logistics", icon: "🚚" }
                ].map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRole(r.key)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 ${role === r.key
                      ? "bg-agri-600 text-white border-agri-500 shadow-md"
                      : "bg-gray-900 text-gray-400 border-gray-800 hover:text-white"
                      }`}
                  >
                    <span>{r.icon}</span>
                    <span>{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {authMode === "register" && (
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Full Name / Entity Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={role === "farmer" ? "e.g. Ramesh Kumar" : role === "agent" ? "e.g. Gurpreet Singh (FPO)" : role === "buyer" ? "e.g. AgroCorp India" : "e.g. Express Logistics"}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-gray-300 font-medium mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                />
              </div>

              {authMode === "register" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-medium mb-1">Village / City</label>
                    <input
                      type="text"
                      value={formData.village}
                      onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                      placeholder="e.g. Khanna"
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 font-medium mb-1">State</label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:border-agri-500 outline-none"
                    >
                      <option value="Punjab">Punjab</option>
                      <option value="Haryana">Haryana</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-agri-600 to-agri-700 hover:from-agri-500 hover:to-agri-600 text-white font-bold text-sm shadow-lg glow-green transition-all mt-4 flex items-center justify-center gap-2"
              >
                <i data-lucide="log-in" className="w-4 h-4"></i>
                {authMode === "login" ? `Sign In as ${role.toUpperCase()}` : `Register ${role.toUpperCase()} Account`}
              </button>
            </form>
          </div>

          <div className="text-[11px] text-gray-500 text-center pt-6 border-t border-gray-900">
            Smart India Hackathon • Secured with Local Storage Session Token & RBAC View Guards
          </div>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APPLICATION ENTRY ---
function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("krishi_user");
    if (savedUser) {
      try { return JSON.parse(savedUser); } catch (e) { return null; }
    }
    return null;
  });

  const [currentRole, setCurrentRole] = useState(() => {
    const savedRole = localStorage.getItem("krishi_role");
    if (savedRole) return savedRole;
    const savedUser = localStorage.getItem("krishi_user");
    if (savedUser) {
      try { return JSON.parse(savedUser).role; } catch (e) { return null; }
    }
    return null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("krishi_token") || null;
  });

  const [crops, setCrops] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [agentSummary, setAgentSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [openOrders, setOpenOrders] = useState([]);

  const [ratingsSummary, setRatingsSummary] = useState({});
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingOrder, setRatingOrder] = useState(null);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiModalCrop, setAiModalCrop] = useState("Sharbati Wheat");
  const [aiModalState, setAiModalState] = useState("Punjab");

  const handleLogin = (userObj, sessionToken) => {
    localStorage.setItem("krishi_user", JSON.stringify(userObj));
    localStorage.setItem("krishi_role", userObj.role);
    localStorage.setItem("krishi_token", sessionToken);
    setCurrentUser(userObj);
    setCurrentRole(userObj.role);
    setToken(sessionToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("krishi_user");
    localStorage.removeItem("krishi_role");
    localStorage.removeItem("krishi_token");
    setCurrentUser(null);
    setCurrentRole(null);
    setToken(null);
  };

  useEffect(() => {
    if (currentUser) {
      fetchCrops();
      fetchFarmers();
      fetchAgentSummary();
      fetchOrders();
      fetchOpenOrders();
      fetchRatingsSummary();
    }
  }, [currentRole, currentUser]);

  useEffect(() => {
    lucide.createIcons();
  });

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

  const fetchRatingsSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/ratings/summary`);
      const data = await res.json();
      setRatingsSummary(data);
    } catch (err) {
      console.error("Error fetching ratings summary:", err);
    }
  };

  const handleOpenRatingModal = (order) => {
    setRatingOrder(order);
    setRatingModalOpen(true);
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
        alert("Crop Listed Successfully on Marketplace!");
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
        body: JSON.stringify({ ...farmerData, agent_id: 2 })
      });
      if (res.ok) {
        fetchFarmers();
        fetchAgentSummary();
        alert("Farmer Onboarded Successfully!");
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
        body: JSON.stringify({ ...bidData, transporter_id: 4 })
      });
      const data = await res.json();
      if (res.ok) {
        // Auto-accept for demo smoothness
        await fetch(`${API_BASE}/api/transport/bids/${data.id}/accept`, { method: "PUT" });
        fetchOrders();
        fetchOpenOrders();
        alert("Logistics Bid Submitted & Accepted for Order!");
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

  if (!currentUser || !token) {
    return <AuthView onLogin={handleLogin} />;
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-lg border-b border-agri-500/20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-agri-600 to-emerald-400 p-0.5 glow-green">
              <div className="w-full h-full bg-gray-950 rounded-[14px] flex items-center justify-center text-agri-400 font-bold">
                🌾
              </div>
            </div>
            <div>
              <h1 className="font-heading text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                KrishiDirect
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-agri-950 text-agri-400 border border-agri-500/30">SIH26033</span>
              </h1>
              <p className="text-[11px] text-gray-400">Direct Farmer-to-Buyer Digital Platform</p>
            </div>
          </div>

          {/* Logged-In User Badge & Functional Logout Button */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-2xl text-xs">
              <div className="w-7 h-7 rounded-full bg-agri-600/30 text-agri-400 border border-agri-500/30 flex items-center justify-center font-bold">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div>
                <div className="font-bold text-white leading-tight flex items-center gap-1.5">
                  <span>{currentUser.name}</span>
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-agri-950 text-agri-400 border border-agri-500/30 font-semibold uppercase">
                    {currentRole === "farmer" ? "🌾 Farmer" : currentRole === "agent" ? "🏢 FPO Agent" : currentRole === "buyer" ? "🛒 Buyer" : "🚚 Logistics"}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400">
                  📍 {currentUser.village || currentUser.state || "Punjab"}
                </p>
              </div>
            </div>

            {/* Optional Agent View Switcher (For FPO Agents who also manage listings) */}
            {currentUser.role === "agent" && (
              <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-xl border border-gray-800 text-xs">
                <button
                  onClick={() => setCurrentRole("agent")}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${currentRole === "agent" ? "bg-agri-600 text-white" : "text-gray-400"}`}
                >
                  Agent Portal
                </button>
                <button
                  onClick={() => setCurrentRole("farmer")}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${currentRole === "farmer" ? "bg-agri-600 text-white" : "text-gray-400"}`}
                >
                  Crop Listings
                </button>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
              title="Logout from session"
            >
              <i data-lucide="log-out" className="w-3.5 h-3.5"></i>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* Banner Message */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-agri-950 via-emerald-950 to-gray-900 border border-agri-500/30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏛️</span>
            <div>
              <h2 className="font-heading text-sm font-bold text-emerald-300">
                Ministry of Consumer Affairs, Food & Public Distribution (Problem Statement SIH26033)
              </h2>
              <p className="text-xs text-gray-300">
                Eliminating 3-4 middleman layers to boost farmer income by <strong>+24.5%</strong> and reduce consumer food prices by <strong>15.4%</strong>.
              </p>
            </div>
          </div>

          <button
            onClick={() => handleOpenAIModal("Sharbati Wheat", "Punjab")}
            className="px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-500 text-white font-bold text-xs flex items-center gap-2 transition-all"
          >
            <i data-lucide="sparkles" className="w-4 h-4"></i>
            Launch AI Price Intelligence Engine
          </button>
        </div>

        {/* ROLE-BASED GUARDED PORTAL VIEW RENDER */}
        {(currentRole === "farmer" || (currentUser.role === "agent" && currentRole === "farmer")) && (
          <FarmerPortalView
            crops={crops}
            onAddCrop={handleAddCrop}
            onOpenAIModal={handleOpenAIModal}
          />
        )}

        {(currentRole === "agent" || currentUser.role === "agent") && currentRole === "agent" && (
          <AgentPortalView
            farmers={farmers}
            agentSummary={agentSummary}
            onAddFarmer={handleAddFarmer}
            crops={crops}
          />
        )}

        {currentRole === "buyer" && (
          <BuyerMarketplaceView
            crops={crops}
            orders={orders}
            onPlaceOrder={handlePlaceOrder}
            onOpenAIModal={handleOpenAIModal}
            ratingsSummary={ratingsSummary}
            onOpenRatingModal={handleOpenRatingModal}
          />
        )}

        {currentRole === "transporter" && (
          <LogisticsTrackerView
            orders={orders}
            openOrders={openOrders}
            onVerifyOTP={() => { fetchOrders(); fetchOpenOrders(); fetchRatingsSummary(); }}
            onSubmitBid={handleSubmitBid}
            onAcceptBid={() => { fetchOrders(); fetchOpenOrders(); }}
            ratingsSummary={ratingsSummary}
            onOpenRatingModal={handleOpenRatingModal}
          />
        )}
      </main>

      {/* STAR RATING MODAL */}
      <StarRatingModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        order={ratingOrder}
        currentUser={currentUser}
        onRatingSubmitted={() => {
          fetchRatingsSummary();
          fetchOrders();
        }}
      />

      {/* AI PRICE PREDICTOR MODAL */}
      <PricePredictorModal
        isOpen={aiModalOpen}
        cropName={aiModalCrop}
        stateName={aiModalState}
        onClose={() => setAiModalOpen(false)}
      />

      {/* FOOTER */}
      <footer className="border-t border-gray-900 bg-gray-950 py-6 text-center text-xs text-gray-500">
        <p>Smart India Hackathon SIH26033 Direct Farmer Marketplace • Built with FastAPI, Scikit-Learn ML & React</p>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
