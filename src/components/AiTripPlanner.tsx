import React, { useState } from 'react';
import { 
  ArrowRight, Search, Plane, Train, Bus, Car, Info, Sparkles, 
  CheckCircle2, XCircle, DollarSign, Clock, ArrowUpRight, 
  MapPin, Ticket, Map, Navigation, ArrowRightLeft, ShieldAlert,
  Sliders, Loader2, RefreshCw, Ship, Coins
} from 'lucide-react';
import { PlannedTripResponse, PlannedTripRoute, PlannedTripTransfer } from '../types';

// Broad list of well-known cities and hubs for the autocomplete options
const POPULAR_DESTINATIONS = [
  "Kolkata, West Bengal, India",
  "Delhi, India",
  "Mumbai, Maharashtra, India",
  "Bengaluru, Karnataka, India",
  "Chennai, Tamil Nadu, India",
  "London, United Kingdom",
  "Paris, France",
  "Tokyo, Japan",
  "Kyoto, Japan",
  "New York City, NY, USA",
  "Boston, MA, USA",
  "San Francisco, CA, USA",
  "Los Angeles, CA, USA",
  "Singapore, Singapore",
  "Sydney, New South Wales, Australia",
  "Dubai, United Arab Emirates",
  "Bangkok, Thailand",
  "Barcelona, Spain",
  "Rome, Italy",
  "Berlin, Germany",
  "Toronto, ON, Canada",
  "Cairo, Egypt",
  "Cape Town, South Africa",
  "Seoul, South Korea",
  "Mumbai Airport (BOM), India",
  "Kolkata Airport (CCU), India",
  "Delhi Airport (DEL), India",
  "London Heathrow Airport (LHR), UK",
  "New York JFK Airport (JFK), USA",
  "Tokyo Narita Airport (NRT), Japan"
];

const destinationPhotos: { [key: string]: string } = {
  "kolkata": "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80",
  "delhi": "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80",
  "mumbai": "https://images.unsplash.com/photo-1562973831-ed590c5a1257?auto=format&fit=crop&w=1200&q=80",
  "bengaluru": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80",
  "bangalore": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80",
  "chennai": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
  "ladakh": "https://images.unsplash.com/photo-1581791538302-03537b9c97bf?auto=format&fit=crop&w=1200&q=80",
  "leh": "https://images.unsplash.com/photo-1581791538302-03537b9c97bf?auto=format&fit=crop&w=1200&q=80",
  "kerala": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80",
  "munnar": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80",
  "alleppey": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80",
  "goa": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  "jaipur": "https://images.unsplash.com/photo-1477584305359-3a39f60f647e?auto=format&fit=crop&w=1200&q=80",
  "rajasthan": "https://images.unsplash.com/photo-1477584305359-3a39f60f647e?auto=format&fit=crop&w=1200&q=80",
  "varanasi": "https://images.unsplash.com/photo-1561361068-619910d65a7e?auto=format&fit=crop&w=1200&q=80",
  "sarnath": "https://images.unsplash.com/photo-1561361068-619910d65a7e?auto=format&fit=crop&w=1200&q=80",
  "agra": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
  "taj": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
  "tokyo": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
  "kyoto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
  "paris": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
  "london": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80"
};

const getDestinationPhotoUrl = (dest: string): string => {
  const norm = dest.toLowerCase();
  for (const [key, url] of Object.entries(destinationPhotos)) {
    if (norm.includes(key)) {
      return url;
    }
  }
  return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80";
};

export default function AiTripPlanner() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [preferences, setPreferences] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [planResult, setPlanResult] = useState<PlannedTripResponse | null>(null);

  // Auto-complete focus and toggle state indices
  const [originFocused, setOriginFocused] = useState(false);
  const [destFocused, setDestFocused] = useState(false);

  // Cost breakdown toggles (storing route index / transfer index states)
  const [showRouteCosts, setShowRouteCosts] = useState<{ [key: number]: boolean }>({});
  const [showTransferCosts, setShowTransferCosts] = useState<{ [key: number]: boolean }>({});

  // Common quick travel search combos for inspiration
  const travelSuggestions = [
    { from: 'Kolkata, West Bengal', to: 'Delhi, India', pref: 'Cheapest sleeper train class' },
    { from: 'Mumbai, Maharashtra', to: 'Goa, India', pref: 'Budget overnight bus vs flights' },
    { from: 'Delhi, India', to: 'Mumbai, India', pref: 'Cheapest instant budget flight' },
    { from: 'London, UK', to: 'Paris, France', pref: 'Fast train options' }
  ];

  const handleSuggestionClick = (from: string, to: string, pref: string) => {
    setOrigin(from);
    setDestination(to);
    setPreferences(pref);
  };

  const toggleRouteCost = (idx: number) => {
    setShowRouteCosts(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleTransferCost = (idx: number) => {
    setShowTransferCosts(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getFilteredCities = (query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return POPULAR_DESTINATIONS.filter(city => 
      city.toLowerCase().includes(lowerQuery) && city.toLowerCase() !== lowerQuery
    ).slice(0, 5); // Max 5 suggestions
  };

  const handlePlanTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) return;

    setIsLoading(true);
    setError(null);
    setShowRouteCosts({});
    setShowTransferCosts({});

    try {
      const response = await fetch('/api/ai/plan-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: origin.trim(),
          destination: destination.trim(),
          preferences: preferences.trim()
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an error while compiling the trip route logic.');
      }

      const data = await response.json();
      if (data.success && data.plan) {
        setPlanResult(data.plan);
      } else {
        throw new Error(data.message || 'Failed to parse AI Trip Planner response.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong while communicating with the AI. Please verify connectivity.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRouteIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('flight') || t.includes('plane') || t.includes('air')) return <Plane className="h-5 w-5" />;
    if (t.includes('train') || t.includes('rail') || t.includes('metro') || t.includes('shinkansen') || t.includes('subway')) return <Train className="h-5 w-5" />;
    if (t.includes('bus') || t.includes('coach') || t.includes('shuttle')) return <Bus className="h-5 w-5" />;
    if (t.includes('ferry') || t.includes('boat') || t.includes('ship')) return <Ship className="h-5 w-5" />;
    return <Car className="h-5 w-5" />;
  };

  const getTransferIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('flight') || t.includes('plane') || t.includes('air')) return <Plane className="h-4 w-4" />;
    if (t.includes('train') || t.includes('rail') || t.includes('metro') || t.includes('subway') || t.includes('tube') || t.includes('railway') || t.includes('shinkansen') || t.includes('tram')) return <Train className="h-4 w-4" />;
    if (t.includes('bus') || t.includes('coach') || t.includes('shuttle')) return <Bus className="h-4 w-4" />;
    if (t.includes('ferry') || t.includes('boat') || t.includes('ship')) return <Ship className="h-4 w-4" />;
    return <Car className="h-4 w-4" />; // default for taxi, uber, Ola, metered cab
  };

  const getCostBadgeColor = (category: string) => {
    switch (category) {
      case 'Cheaper':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/30';
      case 'Moderate':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/30';
      case 'Costly':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/30';
      default:
        return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border-teal-200/50 dark:border-teal-800/30';
    }
  };

  const filteredOriginOptions = getFilteredCities(origin);
  const filteredDestOptions = getFilteredCities(destination);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8" id="ai-trip-planner-view">
      {/* Brand Header */}
      <div className="mb-8 text-center sm:text-left animate-fadeIn">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 dark:bg-teal-950/40 border border-teal-100/60 dark:border-teal-900/50 text-teal-600 dark:text-teal-400 rounded-full text-xs font-semibold mb-3">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          <span>Multimodal Travel Intelligence Room</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          AI Trip Route & Transfer Planner
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl">
          Instantly solve the Place A to Place B travel equation. Compare cheap vs. costly transportation side-by-side (all priced in <strong>INR / ₹</strong>), 
          with detailed transfers, flights, trains, local taxis, and micro-expense itemized structures!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Router Query Controls Dashboard */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-950 rounded-2xl border border-zinc-200/80 dark:border-slate-800/80 shadow-sm p-6 overflow-hidden">
          <h2 className="text-sm font-bold text-zinc-805 dark:text-zinc-200 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-teal-600" />
            Trip Calculator Parameters
          </h2>

          <form onSubmit={handlePlanTrip} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Place A (Origin Point)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Kolkata, West Bengal"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  onFocus={() => setOriginFocused(true)}
                  onBlur={() => setTimeout(() => setOriginFocused(false), 200)}
                  className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-zinc-800 dark:text-zinc-100"
                />

                {/* Autocomplete Suggestions for Origin */}
                {originFocused && filteredOriginOptions.length > 0 && (
                  <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-xl max-h-52 overflow-y-auto divide-y divide-zinc-100 dark:divide-slate-800/60 font-sans">
                    {filteredOriginOptions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setOrigin(city);
                          setOriginFocused(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-teal-50 dark:hover:bg-slate-850 text-xs text-zinc-700 dark:text-zinc-300 transition-all flex items-center gap-2.5"
                      >
                        <MapPin className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                        <span className="truncate">{city}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-center -my-1">
              <button
                type="button"
                onClick={() => {
                  const t = origin;
                  setOrigin(destination);
                  setDestination(t);
                }}
                className="p-1 px-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-zinc-500 dark:text-zinc-400 rounded-lg text-[11px] font-semibold flex items-center gap-1 border border-zinc-200/40 dark:border-slate-700/50 transition-all"
                title="Swap origin and destination"
              >
                <ArrowRightLeft className="h-3 w-3" />
                <span>Swap Targets</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Place B (Destination Point)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Delhi, India"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  onFocus={() => setDestFocused(true)}
                  onBlur={() => setTimeout(() => setDestFocused(false), 200)}
                  className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-zinc-800 dark:text-zinc-100"
                />

                {/* Autocomplete Suggestions for Destination */}
                {destFocused && filteredDestOptions.length > 0 && (
                  <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-xl max-h-52 overflow-y-auto divide-y divide-zinc-100 dark:divide-slate-800/60 font-sans">
                    {filteredDestOptions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setDestination(city);
                          setDestFocused(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-teal-50 dark:hover:bg-slate-850 text-xs text-zinc-700 dark:text-zinc-300 transition-all flex items-center gap-2.5"
                      >
                        <MapPin className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                        <span className="truncate">{city}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                AI Filters & Budget Preferences
              </label>
              <input
                type="text"
                placeholder="e.g. Cheapest trains, express Volvo, non-stop flight"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-zinc-800 dark:text-zinc-100"
              />
              <span className="text-[10px] text-zinc-400 mt-1 block">Specify features you care about (such as low budget, AC coaches, or fast speed).</span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:bg-teal-400"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Synthesizing Optimal Routes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Plan Route Instantly</span>
                </>
              )}
            </button>
          </form>

          {/* Suggested Quick Journeys */}
          <div className="mt-6 border-t border-zinc-100 dark:border-slate-900 pt-5">
            <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2.5">
              Popular AI Route Requests
            </h3>
            <div className="space-y-1.5">
              {travelSuggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(s.from, s.to, s.pref)}
                  className="w-full text-left p-2 rounded-lg bg-zinc-50 hover:bg-teal-50/50 dark:bg-slate-900/50 dark:hover:bg-slate-800/50 border border-zinc-100 dark:border-slate-800 text-xs text-zinc-700 dark:text-zinc-300 transition-all flex items-center gap-1.5 justify-between group"
                >
                  <span className="truncate flex items-center gap-1">
                    <span className="font-semibold text-teal-600 dark:text-teal-450">{s.from.split(',')[0]}</span>
                    <ArrowRight className="h-2.5 w-2.5 text-zinc-455" />
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{s.to.split(',')[0]}</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 italic font-mono group-hover:text-teal-600">Apply</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Itinerary Results Board */}
        <div className="lg:col-span-8 space-y-6">
          {isLoading && (
            <div className="bg-white dark:bg-slate-950 rounded-2xl border border-zinc-200/80 dark:border-slate-800/80 shadow-sm p-12 text-center flex flex-col items-center justify-center min-h-[350px]">
              <div className="p-4 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-2xl animate-spin mb-4">
                <RefreshCw className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-zinc-800 dark:text-zinc-100 mb-1">Pricing dynamic comparison loading...</p>
              <p className="text-sm text-zinc-400 dark:text-zinc-400 max-w-sm">
                Gemini is compiling fare categories, trains berth availability, regional AC buses, airport metros, and ride-shares in INR (₹) for you.
              </p>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl text-rose-800 dark:text-rose-400 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Failed to generate travel itinerary route</h4>
                <p className="text-xs mt-1 text-rose-700 dark:text-rose-400">{error}</p>
                <button
                  onClick={handlePlanTrip}
                  className="mt-2 text-xs font-bold underline text-rose-900 dark:text-rose-200"
                >
                  Retry Calculation
                </button>
              </div>
            </div>
          )}

          {!planResult && !isLoading && !error && (
            <div className="bg-gradient-to-br from-teal-50/50 to-emerald-50/50 dark:from-slate-900/20 dark:to-teal-950/20 rounded-2xl border border-dashed border-zinc-300 dark:border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[350px]">
              <Navigation className="h-10 w-10 text-teal-500 mb-3 animate-pulse" />
              <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base mb-1">Plan Your Multi-Modal Trip</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-4">
                Fill out the origin and destination fields on the left to see travel options (air, rail, and road) categorized by cost and complexity in Indian Rupees.
              </p>
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-zinc-200 dark:border-slate-800 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium select-none">
                <Sparkles className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                <span>Try suggestion: <strong>Kolkata to Delhi</strong></span>
              </div>
            </div>
          )}

          {planResult && !isLoading && !error && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Cinematic Destination Scenery Cover */}
              <div className="h-48 sm:h-64 w-full rounded-2xl overflow-hidden relative shadow-md border border-zinc-250/20 dark:border-slate-800/80">
                <img 
                  src={getDestinationPhotoUrl(planResult.destination)} 
                  alt={planResult.destination} 
                  className="w-full h-full object-cover transition-all duration-700 hover:scale-[1.02] select-none"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/5 pointer-events-none" />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-black/40 backdrop-blur-md border border-white/5 px-2.5 py-1 text-teal-300 rounded-full">
                  <Sparkles className="h-2.5 w-2.5" /> AI Real-Destination Vista
                </div>
                <div className="absolute bottom-5 left-6 text-white text-left z-10">
                  <h2 className="text-xl sm:text-3xl font-black tracking-tight leading-none drop-shadow">
                    {planResult.destination}
                  </h2>
                  <p className="text-xs sm:text-sm text-teal-100 mt-1.5 drop-shadow font-medium">
                    Custom-calculated multi-modal route itinerary mapping
                  </p>
                </div>
              </div>

              {/* Trip Header Cards / Overview */}
              <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 rounded-2xl border border-teal-700 text-white shadow-md relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 bg-white rounded-full w-48 h-48" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between text-xs font-semibold bg-white/20 px-3 py-1 rounded-full w-fit mb-3.5 backdrop-blur-sm">
                    <Map className="h-3.5 w-3.5 mr-1" />
                    <span>Route Summary in Indian Rupees (₹)</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                    <h3 className="text-2xl font-black flex items-center gap-2 truncate">
                      <span>{planResult.origin}</span>
                      <ArrowRight className="h-5 w-5 shrink-0" />
                      <span>{planResult.destination}</span>
                    </h3>
                  </div>
                  <p className="text-sm text-teal-50 leading-relaxed font-medium">
                    {planResult.summary}
                  </p>
                </div>
              </div>

              {/* Transportation Comparison Panel (Costly vs Moderate vs Cheaper) */}
              <div className="bg-white dark:bg-slate-950 rounded-2xl border border-zinc-200/80 dark:border-slate-800/80 shadow-sm p-6">
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-900 pb-3 mb-5">
                  <h3 className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2 text-base">
                    <MapPin className="h-5 w-5 text-teal-600" />
                    1. Transportation Options (Place A to B)
                  </h3>
                  <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">Sorted by Indian Rupee cost tier</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {planResult.routes.map((route, idx) => {
                    const isCostOpen = !!showRouteCosts[idx];
                    return (
                      <div 
                        key={idx}
                        className="border border-zinc-150 dark:border-slate-805 rounded-xl p-4 flex flex-col justify-between bg-zinc-50/50 dark:bg-slate-900/20 hover:border-teal-400 dark:hover:border-teal-800 transition-all text-xs"
                      >
                        <div>
                          {/* Cost category & Icon */}
                          <div className="flex items-center justify-between mb-3.5">
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getCostBadgeColor(route.costCategory)}`}>
                              {route.costCategory}
                            </span>
                            <div className="p-2.5 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-xl">
                              {getRouteIcon(route.type)}
                            </div>
                          </div>

                          {/* Title & Speed */}
                          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mb-1 leading-tight">
                            {route.name}
                          </h4>
                          
                          <div className="flex items-center gap-3.5 my-3 text-zinc-550 dark:text-zinc-400 font-semibold text-[11px]">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              {route.duration}
                            </span>
                            <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-450">
                              <Coins className="w-3.5 h-3.5 shrink-0" />
                              <strong>{route.costEstimate}</strong>
                            </span>
                          </div>

                          {/* Pros and Cons */}
                          <div className="space-y-3 pt-3 border-t border-zinc-200/50 dark:border-slate-800/40">
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide block mb-1">Pros</span>
                              <ul className="space-y-1">
                                {route.pros.map((p, i) => (
                                  <li key={i} className="flex items-start gap-1 text-zinc-600 dark:text-zinc-300 leading-snug">
                                    <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                                    <span>{p}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide block mb-1">Cons & Tradeoffs</span>
                              <ul className="space-y-1">
                                {route.cons.map((c, i) => (
                                  <li key={i} className="flex items-start gap-1 text-zinc-650 dark:text-zinc-350 leading-snug">
                                    <XCircle className="h-3 w-3 text-zinc-400 dark:text-rose-450 shrink-0 mt-0.5" />
                                    <span>{c}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Itemized Expenses Toggle */}
                        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => toggleRouteCost(idx)}
                            className="w-full py-2 px-3 bg-teal-50 hover:bg-teal-100/85 dark:bg-slate-900/60 dark:hover:bg-slate-800/80 text-teal-700 dark:text-teal-400 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 border border-teal-100/40 dark:border-slate-800/60 text-[11px]"
                          >
                            <span>{isCostOpen ? 'Hide Expense Breakdown 📑' : 'Cost Breakdown 📊'}</span>
                          </button>

                          {isCostOpen && (
                            <div className="mt-2.5 p-2.5 rounded-lg bg-teal-50/30 dark:bg-slate-950/40 border border-teal-100/30 dark:border-teal-900/30 animate-fadeIn text-[11px]">
                              <div className="text-[10px] font-extrabold text-teal-900 dark:text-teal-400 uppercase tracking-widest border-b border-teal-100/50 dark:border-teal-900/40 pb-1 mb-1.5 flex justify-between">
                                <span>Expense Item</span>
                                <span>Est. Cost</span>
                              </div>
                              <div className="space-y-1">
                                {route.itemizedCosts && route.itemizedCosts.length > 0 ? (
                                  route.itemizedCosts.map((item, i) => (
                                    <div key={i} className="flex justify-between text-zinc-650 dark:text-zinc-300">
                                      <span className="truncate pr-1">• {item.label}</span>
                                      <span className="font-mono font-bold shrink-0 text-zinc-800 dark:text-zinc-200">₹{item.amountINR.toLocaleString('en-IN')}</span>
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-zinc-400 italic">No breakdown elements simulated.</div>
                                )}
                              </div>
                              <div className="border-t border-teal-100/50 dark:border-teal-900/30 mt-2 pt-1.5 flex justify-between items-center font-bold text-teal-800 dark:text-teal-300">
                                <span>Estimated Total</span>
                                <span className="font-mono">₹{(route.totalCostINR || 0).toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Arrivals Connection / Transfers Area (POST-ARRIVAL DETAILS) */}
              <div className="bg-white dark:bg-slate-950 rounded-2xl border border-zinc-200/80 dark:border-slate-800/80 shadow-sm p-6">
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-900 pb-3 mb-5">
                  <h3 className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2 text-base">
                    <Ticket className="h-5 w-5 text-teal-600" />
                    2. Post-Arrival Hub Transfers in {planResult.destination}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 font-bold bg-amber-50 text-amber-700 border border-amber-200/50 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/20 rounded-full">
                    Crucial local Secrets
                  </span>
                </div>

                <p className="text-xs text-zinc-400 dark:text-zinc-400 mb-4 max-w-2xl leading-relaxed">
                  After landing or exiting the central station of your long-haul transit in {planResult.destination}, 
                  use these pre-approved connections to reach downtown or hotel districts without getting lost or overpaying. All estimates are listed in Indian Rupees.
                </p>

                <div className="space-y-4">
                  {planResult.transfers.map((terminal, idx) => {
                    const isTransferOpen = !!showTransferCosts[idx];
                    return (
                      <div 
                        key={idx}
                        className="border border-zinc-100 dark:border-slate-900 bg-zinc-50/45 dark:bg-slate-900/10 p-5 rounded-xl block-item text-xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-slate-900 pb-3 mb-3">
                          <div className="flex items-start gap-3">
                            <div className="p-2.5 bg-teal-50 dark:bg-teal-950/45 text-teal-600 dark:text-teal-400 rounded-xl shrink-0 mt-0.5">
                              {getTransferIcon(terminal.type || terminal.name)}
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-extrabold tracking-widest text-teal-600 dark:text-teal-400 block mb-0.5">
                                {terminal.type}
                              </span>
                              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                                {terminal.name}
                              </h4>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1 font-mono text-zinc-500 dark:text-zinc-400 font-bold bg-zinc-100 dark:bg-slate-800 p-1 px-2.5 rounded-lg">
                              <Clock className="h-3 w-3" />
                              {terminal.duration}
                            </span>
                            <span className="flex items-center gap-0.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-zinc-100 dark:bg-slate-800 p-1 px-2.5 rounded-lg border border-emerald-100/30">
                              ₹{terminal.costEstimate.replace('₹', '')}
                            </span>
                            <span className="px-2 py-1 bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-900/30 text-[10px] rounded-lg font-bold">
                              {terminal.suitability}
                            </span>
                          </div>
                        </div>

                        <div className="text-zinc-650 dark:text-zinc-300 leading-relaxed text-[12px] flex items-start gap-2.5">
                          <Info className="h-4.5 w-4.5 text-teal-500 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-zinc-850 dark:text-zinc-200">How to ride & purchase ticket:</strong>{' '}
                            {terminal.details}
                          </div>
                        </div>

                        {/* Interactive Transfer Cost Breakdown */}
                        <div className="mt-3.5 pt-2 pt-1 border-t border-zinc-150/50 dark:border-slate-800/40">
                          <button
                            type="button"
                            onClick={() => toggleTransferCost(idx)}
                            className="py-1 px-2.5 bg-teal-50 hover:bg-teal-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-teal-700 dark:text-teal-400 font-bold rounded-lg transition-all inline-flex items-center gap-1.5 border border-teal-100/40 dark:border-slate-800/50 text-[10px]"
                          >
                            <span>{isTransferOpen ? 'Hide Expense Breakdown 📑' : 'Cost Breakdown 📊'}</span>
                          </button>

                          {isTransferOpen && (
                            <div className="mt-2.5 p-3 rounded-lg bg-teal-50/30 dark:bg-slate-950/40 border border-teal-100/30 dark:border-teal-900/30 max-w-sm animate-fadeIn">
                              <div className="text-[10px] font-extrabold text-teal-900 dark:text-teal-400 uppercase tracking-widest border-b border-teal-100/50 dark:border-teal-900/40 pb-1 mb-1.5 flex justify-between">
                                <span>Expense Item</span>
                                <span>Est. Cost</span>
                              </div>
                              <div className="space-y-1">
                                {terminal.itemizedCosts && terminal.itemizedCosts.length > 0 ? (
                                  terminal.itemizedCosts.map((item, i) => (
                                    <div key={i} className="flex justify-between text-zinc-650 dark:text-zinc-350">
                                      <span>• {item.label}</span>
                                      <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">₹{item.amountINR.toLocaleString('en-IN')}</span>
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-zinc-400 italic">No breakdown elements simulated.</div>
                                )}
                              </div>
                              <div className="border-t border-teal-100/50 dark:border-teal-900/30 mt-2 pt-1.5 flex justify-between items-center font-bold text-teal-800 dark:text-teal-300">
                                <span>Total Connection Fare</span>
                                <span className="font-mono">₹{(terminal.totalCostINR || 0).toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actionable Local AI Travel Tips */}
              <div className="bg-white dark:bg-slate-950 rounded-2xl border border-zinc-200/80 dark:border-slate-800/80 shadow-sm p-6">
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2 text-base border-b border-zinc-100 dark:border-slate-900 pb-3 mb-4">
                  <Sparkles className="h-5 w-5 text-teal-605" />
                  3. Actionable AI Local Routing Insights
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {planResult.aiTips.map((tip, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 border border-dashed border-teal-100/80 dark:border-slate-800 bg-teal-50/20 dark:bg-teal-950/10 rounded-xl flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed"
                    >
                      <span className="flex items-center justify-center p-1 font-mono text-[10px] font-black bg-teal-105 bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-450 rounded-md shrink-0 h-5 w-5">
                        {idx + 1}
                      </span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
