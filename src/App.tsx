/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Compass, MapPin, Calendar, Sparkles, Check, CheckCircle2, UserCheck, 
  Search, SlidersHorizontal, Plus, Users, ArrowUpRight, Flame, Heart, 
  Star, Briefcase, PlusCircle, User, MessageCircle, RefreshCw, ChevronRight, X,
  Activity, DollarSign, Languages, Info, ArrowRight, UserPlus, Sparkle
} from 'lucide-react';
import Navbar from './components/Navbar';
import AIMatchReport from './components/AIMatchReport';
import AiTripPlanner from './components/AiTripPlanner';
import InteractiveMap from './components/InteractiveMap';
import { UserProfile, Trip, AIInsights } from './types';
import { useTheme } from './context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

const destinationPhotos: { [key: string]: string } = {
  "kolkata": "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=600&q=80",
  "delhi": "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80",
  "mumbai": "https://images.unsplash.com/photo-1562973831-ed590c5a1257?auto=format&fit=crop&w=600&q=80",
  "bengaluru": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
  "bangalore": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
  "chennai": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80",
  "ladakh": "https://images.unsplash.com/photo-1581791538302-03537b9c97bf?auto=format&fit=crop&w=600&q=80",
  "leh": "https://images.unsplash.com/photo-1581791538302-03537b9c97bf?auto=format&fit=crop&w=600&q=80",
  "kerala": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=80",
  "munnar": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=80",
  "alleppey": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=80",
  "goa": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
  "jaipur": "https://images.unsplash.com/photo-1477584305359-3a39f60f647e?auto=format&fit=crop&w=600&q=80",
  "rajasthan": "https://images.unsplash.com/photo-1477584305359-3a39f60f647e?auto=format&fit=crop&w=600&q=80",
  "varanasi": "https://images.unsplash.com/photo-1561361068-619910d65a7e?auto=format&fit=crop&w=600&q=80",
  "sarnath": "https://images.unsplash.com/photo-1561361068-619910d65a7e?auto=format&fit=crop&w=600&q=80",
  "agra": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80",
  "taj": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80",
  "tokyo": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
  "kyoto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
  "paris": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
  "london": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80"
};

const getDestinationPhotoUrl = (dest: string): string => {
  const norm = dest.toLowerCase();
  for (const [key, url] of Object.entries(destinationPhotos)) {
    if (norm.includes(key)) {
      return url;
    }
  }
  return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80";
};

export default function App() {
  const { theme } = useTheme();

  // Active Screen / Tab routing
  const [currentTab, setCurrentTab] = useState<string>('explore');

  // Profiles & Trips States
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  
  // Loading states
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingTrips, setLoadingTrips] = useState(true);

  // Filter States (Explore Tab)
  const [searchQuery, setSearchQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [leavingSoonOnly, setLeavingSoonOnly] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<string[]>([]);
  const [selectedDestinationFilter, setSelectedDestinationFilter] = useState<string>('All');

  // Highlighted Trip Detail (Explore Tab Drawer)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [focusedMapTripId, setFocusedMapTripId] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<{ [tripId: string]: AIInsights }>({});
  const [aiLoading, setAiLoading] = useState(false);

  // Status popups
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  // Profile Form States (Local edit state for Tab 4)
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('🎒');
  const [editBio, setEditBio] = useState('');
  const [editAge, setEditAge] = useState(25);
  const [editGender, setEditGender] = useState('Female');
  const [editBudget, setEditBudget] = useState<'Budget' | 'Moderate' | 'Luxury'>('Moderate');
  const [editStyles, setEditStyles] = useState<string[]>([]);
  const [editLanguages, setEditLanguages] = useState<string[]>([]);

  // Host Itinerary Construction Form States (Tab 3)
  const [hostTitle, setHostTitle] = useState('');
  const [hostDestination, setHostDestination] = useState('');
  const [hostStartDate, setHostStartDate] = useState('');
  const [hostEndDate, setHostEndDate] = useState('');
  const [hostMaxGroupSize, setHostMaxGroupSize] = useState(4);
  const [hostBudget, setHostBudget] = useState<'Budget' | 'Moderate' | 'Luxury'>('Moderate');
  const [hostDescription, setHostDescription] = useState('');
  const [hostTagInput, setHostTagInput] = useState('');
  const [hostTags, setHostTags] = useState<string[]>(["Adventure", "Foodie"]);
  const [hostItinerary, setHostItinerary] = useState<string[]>([
    "Day 1: Arrive, check into accommodations and arrange initial team huddle",
    "Day 2: Morning discovery tour & local authentic dining session",
    "Day 3: Outdoor activities, checkout transition & farewell hugs"
  ]);
  const [hostNewItineraryItem, setHostNewItineraryItem] = useState('');

  // AI Matching Lab page selected trip target (Tab 2)
  const [labSelectedTripId, setLabSelectedTripId] = useState<string>('');

  // Custom styling mappings for dynamic theme
  const glassClass = theme === 'dark' ? 'glass-dark' : 'glass-light';
  const textPrimary = theme === 'dark' ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const bgSubtle = theme === 'dark' ? 'bg-slate-905/85' : 'bg-slate-50/80';
  const borderSubtle = theme === 'dark' ? 'border-slate-800' : 'border-slate-200/80';
  const cardOuterClass = theme === 'dark' ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200/60 bg-white/40';

  // Fetch profiles and loaded expeditions
  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        // Sync to edit form
        setEditName(data.name);
        setEditAvatar(data.avatar);
        setEditBio(data.bio);
        setEditAge(data.age);
        setEditGender(data.gender);
        setEditBudget(data.budgetPreference);
        setEditStyles(data.travelStyle);
        setEditLanguages(data.languages);
      }
    } catch (err) {
      console.error("Error fetching profile", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchTrips = async () => {
    try {
      const res = await fetch('/api/trips');
      if (res.ok) {
        const data = await res.json();
        setTrips(data);
        if (data.length > 0) {
          setSelectedTrip(data[0]);
          setLabSelectedTripId(data[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching trips", err);
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchTrips();
  }, []);

  // Update profile persona DNA
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName) return;

    try {
      const updated: UserProfile = {
        id: profile?.id || 'user_avatar',
        name: editName,
        avatar: editAvatar,
        bio: editBio,
        age: editAge,
        gender: editGender,
        verified: profile?.verified ?? true,
        budgetPreference: editBudget,
        travelStyle: editStyles,
        languages: editLanguages
      };

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setAiInsights({}); // Invalidate match caching
        showToast("Traveling DNA updated successfully!", "success");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to save profile changes.", "info");
    }
  };

  // Host a new trip (Tab 3)
  const handlePublishTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostTitle || !hostDestination || !hostStartDate || !hostEndDate) {
      showToast("Please provide all itinerary metadata.", "info");
      return;
    }

    try {
      const tripData = {
        title: hostTitle,
        destination: hostDestination,
        startDate: hostStartDate,
        endDate: hostEndDate,
        maxGroupSize: hostMaxGroupSize,
        budget: hostBudget,
        tags: hostTags,
        itinerary: hostItinerary,
        description: hostDescription
      };

      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tripData)
      });

      if (res.ok) {
        const data = await res.json();
        setTrips(prev => [data.trip, ...prev]);
        setSelectedTrip(data.trip);
        setLabSelectedTripId(data.trip.id);
        
        // Clear Form fields
        setHostTitle('');
        setHostDestination('');
        setHostStartDate('');
        setHostEndDate('');
        setHostDescription('');
        setHostTags(["Adventure", "Foodie"]);
        setHostItinerary([
          "Day 1: Arrive, check into accommodations and arrange initial team huddle",
          "Day 2: Morning discovery tour & local authentic dining session",
          "Day 3: Outdoor activities, checkout transition & farewell hugs"
        ]);

        showToast("Expedition posted to WanderMatch feed!", "success");
        setCurrentTab('explore'); // Route back
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to publish expedition.", "info");
    }
  };

  // Join Trip group squad
  const handleJoinTrip = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/trips/${id}/join`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTrips(prev => prev.map(t => t.id === id ? data.trip : t));
        if (selectedTrip?.id === id) {
          setSelectedTrip(data.trip);
        }
        showToast("Successfully joined expedition squad!", "success");
      } else {
        const errData = await res.json();
        showToast(errData.message || "Cannot join trip capacity", "info");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Leave active squad
  const handleLeaveTrip = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/trips/${id}/leave`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTrips(prev => prev.map(t => t.id === id ? data.trip : t));
        if (selectedTrip?.id === id) {
          setSelectedTrip(data.trip);
        }
        showToast("Successfully left expedition squad.", "info");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Generate dynamic AI analyses
  const handleCalculateMatch = async (tripId: string) => {
    if (aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripId })
      });
      if (res.ok) {
        const data = await res.json();
        setAiInsights(prev => ({
          ...prev,
          [tripId]: data
        }));
        showToast("AI Match Matrix generated successfully!", "success");
      }
    } catch (err) {
      console.error("AI matchmaking failed", err);
      showToast("Analytical matching services unavailable.", "info");
    } finally {
      setAiLoading(false);
    }
  };

  const showToast = (text: string, type: 'success' | 'info') => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4500);
  };

  // Filters calculation routines
  const getDestinationCount = (keyword: string) => {
    if (keyword === 'All') return trips.length;
    return trips.filter(t => t.destination.toLowerCase().includes(keyword.toLowerCase())).length;
  };

  const filteredTrips = trips.filter(trip => {
    const matchQuery = 
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.hostProfile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchVerified = !verifiedOnly || trip.hostProfile.verified;
    const matchLeavingSoon = !leavingSoonOnly || trip.leavingSoon;
    const matchBudget = selectedBudget.length === 0 || selectedBudget.includes(trip.budget);
    const matchDestinationFilter = selectedDestinationFilter === 'All' || 
      trip.destination.toLowerCase().includes(selectedDestinationFilter.toLowerCase());

    return matchQuery && matchVerified && matchLeavingSoon && matchBudget && matchDestinationFilter;
  });

  const AVATAR_POOL = ["🏃‍♂️", "🧗‍♀️", "🏄‍♂️", "✈️", "🌸", "🎒", "📸", "🧘‍♀️", "🌴", "🏂", "🏕️", "☕"];
  const ACCESSIBLE_STYLES = ["Hiking", "Photography", "Adventure", "Street Food", "Backpacker", "Culture", "Chill", "Beach", "Nightlife", "Yoga", "History", "Eco Tourism"];
  const ACCESSIBLE_LANGUAGES = ["English", "Spanish", "Japanese", "German", "Thai", "Arabic", "French", "Italian", "Hindi", "Mandarin"];

  const toggleFormStyle = (styleName: string) => {
    if (editStyles.includes(styleName)) {
      setEditStyles(editStyles.filter(s => s !== styleName));
    } else {
      setEditStyles([...editStyles, styleName]);
    }
  };

  const toggleFormLanguage = (langName: string) => {
    if (editLanguages.includes(langName)) {
      setEditLanguages(editLanguages.filter(l => l !== langName));
    } else {
      setEditLanguages([...editLanguages, langName]);
    }
  };

  const currentLabTrip = trips.find(t => t.id === labSelectedTripId) || selectedTrip;

  return (
    <div className={`min-h-screen flex flex-col font-sans relative antialiased transition-colors duration-300 ${
      theme === 'dark' ? 'mesh-bg-dark text-slate-100' : 'mesh-bg-light text-slate-900'
    }`}>
      
      {/* Absolute Dynamic Neon Spotlights */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-indigo-600/10 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-amber-500/5 dark:bg-amber-400/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Modern Status Banner */}
      {statusMessage && (
        <div id="toast-notif" className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-zinc-950 text-white shadow-2xl text-xs font-bold animate-bounce border border-zinc-800">
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 animate-pulse" />
          ) : (
            <Sparkles className="h-5 w-5 text-amber-400 animate-spin" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Navbar Integration */}
      {profile && (
        <Navbar 
          profile={profile} 
          currentTab={currentTab} 
          onChangeTab={(tab) => {
            setCurrentTab(tab);
            // Sync current active trip state for lab if changed
            if (tab === 'ai-lab' && trips.length > 0 && !labSelectedTripId) {
              setLabSelectedTripId(trips[0].id);
            }
          }} 
        />
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <AnimatePresence mode="wait">
          {/* ==================== SCREEN 1: EXPLORE ROAD $=$ */}
          {currentTab === 'explore' && (
            <motion.div 
              key="explore"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="flex flex-col lg:flex-row gap-6"
            >
            
            {/* Filter Sidebar Column */}
            <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-6">
              
              {/* Refined Search Widget */}
              <div className={`${glassClass} rounded-2xl p-5 border shadow-sm`}>
                <h3 className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest mb-3.5">
                  Refined Search
                </h3>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search destinations, tags..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full bg-transparent border rounded-xl py-2 px-3 pl-8 text-xs placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${borderSubtle}`}
                  />
                  <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="text-[10px] text-zinc-400 hover:text-zinc-650 absolute right-2.5 top-2.5 px-1 font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Verified & Leaving soon Switches */}
              <div className={`${glassClass} rounded-2xl p-5 border shadow-sm flex flex-col gap-5`}>
                <div>
                  <h3 className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest mb-3">
                    Expedition Status
                  </h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={verifiedOnly}
                        onChange={(e) => setVerifiedOnly(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4.5 h-4.5 border-zinc-300" 
                      />
                      <span className="flex items-center gap-1.5">
                        Verified Guides 
                        <span className="bg-amber-100 dark:bg-amber-550/20 text-amber-700 dark:text-amber-400 font-extrabold px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider">
                          Gold
                        </span>
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={leavingSoonOnly}
                        onChange={(e) => setLeavingSoonOnly(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4.5 h-4.5 border-zinc-300" 
                      />
                      <span className="flex items-center gap-1">
                        Leaving Soon <Flame className="h-3 w-3 text-amber-500 animate-pulse fill-amber-500" />
                      </span>
                    </label>
                  </div>
                </div>

                {/* Pricing Level Toggles */}
                <div className={`border-t pt-4 ${borderSubtle}`}>
                  <h3 className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest mb-3">
                    Expense Level Tiers
                  </h3>
                  <div className="space-y-2">
                    {[
                      { key: 'Budget', desc: 'Minimal spending, backpacking style' },
                      { key: 'Moderate', desc: 'Standard hostels & comfortable trips' },
                      { key: 'Luxury', desc: 'Sleek transfers & private stays' }
                    ].map((item) => {
                      const isActive = selectedBudget.includes(item.key);
                      return (
                        <button
                          key={item.key}
                          onClick={() => {
                            if (selectedBudget.includes(item.key)) {
                              setSelectedBudget(selectedBudget.filter(b => b !== item.key));
                            } else {
                              setSelectedBudget([...selectedBudget, item.key]);
                            }
                          }}
                          className={`w-full text-left p-2 rounded-xl text-xs border transition-all ${
                            isActive 
                              ? 'bg-indigo-600/10 border-indigo-550 text-indigo-600 dark:text-indigo-400 font-black' 
                              : 'bg-transparent hover:bg-zinc-550/5 text-zinc-600 dark:text-slate-400'
                          } ${borderSubtle}`}
                        >
                          <div className="flex justify-between items-center">
                            <span>{item.key}</span>
                            {isActive && <div className="h-1.5 w-1.5 rounded-full bg-indigo-500"></div>}
                          </div>
                          <p className="text-[9px] text-zinc-400 mt-0.5 font-normal leading-tight">{item.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Popular Spot Links */}
              <div className={`${glassClass} rounded-2xl p-5 border shadow-sm`}>
                <h3 className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest mb-3">
                  Popular Hotspots
                </h3>
                <ul className="space-y-1">
                  {[
                    { name: 'All', label: 'All Global Spots' },
                    { name: 'Japan', label: 'Kyoto & Tokyo 🎏' },
                    { name: 'Argentina', label: 'Patagonia Peaks 🏔️' },
                    { name: 'Thailand', label: 'Koh Samui Beaches 🏝️' },
                    { name: 'Germany', label: 'Bavarian Castles 🏰' },
                    { name: 'Morocco', label: 'Sahara Desert 🏜️' }
                  ].map((loc) => {
                    const count = getDestinationCount(loc.name);
                    const active = selectedDestinationFilter === loc.name;
                    return (
                      <li key={loc.name}>
                        <button
                          onClick={() => setSelectedDestinationFilter(loc.name)}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded-xl text-xs transition-all ${
                            active 
                              ? 'bg-indigo-600 font-bold text-white shadow-sm' 
                              : 'text-zinc-600 dark:text-slate-400 hover:bg-indigo-500/5'
                          }`}
                        >
                          <span className="truncate">{loc.label}</span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold ${
                            active ? 'bg-white/25 text-white' : 'bg-zinc-150 dark:bg-slate-800 text-zinc-500 dark:text-slate-400'
                          }`}>
                            {count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

            </aside>

            {/* Middle Expedition Deck Column */}
            <div className="flex-1 flex flex-col gap-5">
              
              {/* Dynamic Header */}
              <div className="flex flex-col sm:row items-start sm:items-end justify-between gap-3 bg-zinc-100/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-zinc-200/50 dark:border-slate-800/80">
                <div>
                  <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                    Active Expeditions <span className="text-sm font-semibold opacity-70">({filteredTrips.length} active)</span>
                  </h2>
                  <p className="text-[11px] text-zinc-400 mt-1">Explore custom trips. Click to open focus itinerary and evaluate alignment scores.</p>
                </div>
                
                {/* Reset Filters options */}
                {(verifiedOnly || leavingSoonOnly || selectedBudget.length > 0 || searchQuery || selectedDestinationFilter !== 'All') && (
                  <button
                    onClick={() => {
                      setVerifiedOnly(false);
                      setLeavingSoonOnly(false);
                      setSelectedBudget([]);
                      setSelectedDestinationFilter('All');
                      setSearchQuery('');
                    }}
                    className="text-xs text-indigo-500 hover:text-indigo-600 hover:underline font-bold"
                  >
                    Reset Filter Parameters
                  </button>
                )}
              </div>

              {/* Interactive map view of listed trips */}
              {!loadingTrips && filteredTrips.length > 0 && (
                <InteractiveMap
                  trips={filteredTrips}
                  selectedTrip={selectedTrip}
                  onSelectTrip={(trip) => {
                    setSelectedTrip(trip);
                    setFocusedMapTripId(trip.id);
                  }}
                  focusedTripId={focusedMapTripId}
                  onClearFocus={() => setFocusedMapTripId(null)}
                  glassClass={glassClass}
                  theme={theme}
                />
              )}

              {/* Bento cards output */}
              {loadingTrips ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                  {[1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      className={`${glassClass} rounded-2xl p-4.5 flex flex-col justify-between border ${cardOuterClass} opacity-75`}
                    >
                      <div>
                        {/* Upper category and tags */}
                        <div className="flex items-center justify-between gap-1 mb-3">
                          <div className="h-[18px] w-32 bg-indigo-500/10 dark:bg-indigo-500/5 rounded"></div>
                          <div className="h-4 w-12 bg-zinc-200 dark:bg-slate-800 rounded"></div>
                        </div>

                        {/* Title line */}
                        <div className="h-5 w-4/5 bg-zinc-350 dark:bg-slate-700 rounded mb-2.5"></div>
                        
                        {/* Description lines */}
                        <div className="space-y-1.5 mt-3">
                          <div className="h-3 w-full bg-zinc-200 dark:bg-slate-800 rounded"></div>
                          <div className="h-3 w-5/6 bg-zinc-200 dark:bg-slate-800 rounded"></div>
                        </div>

                        {/* AI Matrix Ribbon Placeholder */}
                        <div className="mt-4 pt-2.5 pb-2.5 px-2.5 rounded-lg bg-indigo-500/5 dark:bg-indigo-500/2 border border-indigo-200/5 flex items-center justify-between">
                          <div className="h-3.5 w-24 bg-zinc-200 dark:bg-slate-800 rounded"></div>
                          <div className="h-4 w-16 bg-indigo-500/30 rounded"></div>
                        </div>

                        {/* Tags */}
                        <div className="flex gap-1.5 mt-4">
                          <div className="h-[18px] w-12 bg-zinc-150 dark:bg-slate-800/60 rounded"></div>
                          <div className="h-[18px] w-14 bg-zinc-150 dark:bg-slate-800/60 rounded"></div>
                          <div className="h-[18px] w-10 bg-zinc-150 dark:bg-slate-800/60 rounded"></div>
                        </div>
                      </div>

                      {/* Bottom avatar and action placeholder */}
                      <div className="mt-5 pt-3.5 border-t border-zinc-200/40 dark:border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8.5 w-8.5 rounded-xl bg-zinc-200 dark:bg-slate-800"></div>
                          <div className="space-y-1">
                            <div className="h-3.5 w-16 bg-zinc-250 dark:bg-slate-750 rounded"></div>
                            <div className="h-2.5 w-12 bg-zinc-200 dark:bg-slate-800 rounded"></div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <div className="h-7.5 w-24 bg-zinc-200 dark:bg-slate-800 rounded-lg"></div>
                          <div className="h-7.5 w-10 bg-zinc-200 dark:bg-slate-800 rounded-lg"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTrips.length === 0 ? (
                <div className={`${glassClass} rounded-3xl p-12 text-center border-dashed`}>
                  <Compass className="h-10 w-10 text-zinc-400 mx-auto mb-3" />
                  <h4 className="text-sm font-bold text-zinc-600">No matching itineraries found</h4>
                  <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Try broadening search queries or clearing active filters to refresh current schedules.</p>
                </div>
              ) : (
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredTrips.map((trip) => {
                      const isSelected = selectedTrip?.id === trip.id;
                      const isUserHost = profile?.id === trip.hostId;
                      const matchReport = aiInsights[trip.id];

                      return (
                        <motion.div
                          layout
                          initial={{ opacity: 0, scale: 0.92, y: 15 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -15 }}
                          transition={{ 
                            type: "spring",
                            stiffness: 300,
                            damping: 25,
                            layout: { duration: 0.35, type: "spring", stiffness: 280, damping: 28 }
                          }}
                          key={trip.id}
                          onClick={() => setSelectedTrip(trip)}
                          className={`${glassClass} rounded-2xl p-4.5 flex flex-col justify-between cursor-pointer border ${
                            isSelected 
                              ? 'border-indigo-500 bg-white/95 dark:bg-slate-900/90 ring-1 ring-indigo-500/10 shadow-lg' 
                              : 'hover:bg-white dark:hover:bg-slate-900/40'
                          }`}
                        >
                          <div>
                            
                            {/* Landscape Image of Target Destination Spot */}
                            <div className="h-32 w-full rounded-xl overflow-hidden relative mb-3 bg-zinc-100 dark:bg-slate-900 border border-zinc-200/20 shadow-sm group">
                              <img 
                                src={getDestinationPhotoUrl(trip.destination)} 
                                alt={trip.destination} 
                                className="w-full h-full object-cover select-none brightness-[0.9] dark:brightness-[0.8] transition-all duration-500 group-hover:scale-105" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/45 backdrop-blur-sm border border-white/5 text-[9px] font-black tracking-wide text-zinc-100">
                                <MapPin className="h-2.5 w-2.5 text-teal-400" /> {trip.destination.split(',')[0]}
                              </div>
                            </div>
                            
                            {/* Upper category and tags */}
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2.5 py-0.5 id-dest-indicator rounded">
                                ✈ {trip.destination.split(',').slice(-2).join(', ').trim()}
                              </span>
                              
                              <div className="flex items-center gap-1">
                                {trip.leavingSoon && (
                                  <span className="flex items-center gap-0.5 text-[8px] font-black uppercase tracking-wider bg-amber-500 text-white px-2 py-0.5 rounded-full">
                                    <Flame className="h-2 w-2 fill-white" /> Soon
                                  </span>
                                )}
                                <span className="text-[9px] font-bold uppercase tracking-wider opacity-75">
                                  {trip.budget}
                                </span>
                              </div>
                            </div>

                            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight mt-1 line-clamp-1">
                              {trip.title}
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                              {trip.description}
                            </p>

                            {/* Quick Alignment Ribbon if calculated */}
                            {matchReport && (
                              <div className="mt-3 flex items-center justify-between rounded-lg bg-indigo-500/10 px-2.5 py-1.5 border border-indigo-200/20">
                                <span className="text-[9px] text-zinc-500 flex items-center gap-1 font-bold">
                                  <Sparkles className="h-3 w-3 text-indigo-500 animate-spin" /> AI Matrix Match:
                                </span>
                                <span className="text-[10px] font-black text-indigo-500">
                                  {matchReport.compatibilityScore}% Match
                                </span>
                              </div>
                            )}

                            {/* Tags iteration */}
                            <div className="flex flex-wrap gap-1 mt-3">
                              {trip.tags.map(t => (
                                <span key={t} className="text-[9px] font-semibold text-zinc-500 dark:text-slate-400 bg-zinc-100 dark:bg-slate-800 border border-zinc-200/20 px-2 py-0.5 rounded">
                                  #{t}
                                </span>
                              ))}
                            </div>

                          </div>

                          {/* Bottom Guide Avatar and actions */}
                          <div className="mt-4 pt-3.5 border-t border-zinc-200/40 dark:border-slate-800/80 flex items-center justify-between">
                            
                            <div className="flex items-center gap-2">
                              <div className="relative">
                                <span className="text-lg bg-zinc-100 dark:bg-slate-800 h-8.5 w-8.5 flex items-center justify-center rounded-xl border border-zinc-200/50 dark:border-slate-700">
                                  {trip.hostProfile.avatar}
                                </span>
                                {trip.hostProfile.verified && (
                                  <span className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full bg-amber-400 border-2 border-white dark:border-slate-900 flex items-center justify-center">
                                    <span className="text-[8px] text-white font-extrabold">✓</span>
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px]">
                                <p className="font-extrabold">{isUserHost ? "You (Host)" : trip.hostProfile.name}</p>
                                <p className="text-zinc-400 mt-0.5">Spk: {trip.hostProfile.languages.slice(0,2).join(', ')}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTrip(trip);
                                  setFocusedMapTripId(trip.id);
                                }}
                                className="text-[9.5px]/none hover:text-indigo-500 dark:hover:text-indigo-400 font-bold flex items-center gap-1 px-2.5 py-1.5 bg-zinc-150/40 hover:bg-zinc-150/80 dark:bg-slate-800/40 dark:hover:bg-slate-805/85 rounded-lg transition-all border border-zinc-250/10"
                                title="Visualize destination coordinates on the regional radar"
                              >
                                <Compass className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                                <span>View on Map</span>
                              </button>
                              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-slate-800 px-2 py-1.5 rounded-lg border border-zinc-200/10">
                                <Users className="h-3.5 w-3.5 text-zinc-500" />
                                <span className="text-[10px] font-semibold">{trip.groupSize}/{trip.maxGroupSize}</span>
                              </div>

                              {isUserHost ? (
                                <span className="text-[9px] font-bold text-indigo-500 px-2.5 py-1.5">Owner</span>
                              ) : (
                                trip.groupSize >= trip.maxGroupSize ? (
                                  <span className="text-[9.5px] font-extrabold text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-slate-800 px-2 py-1.5 rounded-xl">Full</span>
                                ) : (
                                  <button
                                    onClick={(e) => handleJoinTrip(trip.id, e)}
                                    className="text-[9.5px] font-black uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-all"
                                  >
                                    Join Squad
                                  </button>
                                )
                              )}
                            </div>

                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}

            </div>

            {/* Right Detailed Sidebar Drawer Column */}
            {selectedTrip && (
              <aside className="w-full lg:w-96 flex-shrink-0 flex flex-col gap-5">
                
                {/* Custom Itinerary Focus Info */}
                <div className={`${glassClass} rounded-3xl p-6 border shadow-xl relative overflow-hidden`}>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                      Active Focal Timeline
                    </span>
                    <span className="bg-indigo-500/10 text-indigo-500 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                      Verified Setup
                    </span>
                  </div>

                  <h3 className="text-lg font-black tracking-tight text-zinc-900 dark:text-white leading-snug">
                    {selectedTrip.title}
                  </h3>
                  <p className="text-xs text-indigo-500 mt-1 flex items-center gap-1 font-bold">
                    <MapPin className="h-3.5 w-3.5" /> {selectedTrip.destination}
                  </p>

                  <div className="grid grid-cols-2 gap-3 my-4 p-3 bg-zinc-105/30 dark:bg-slate-900/40 border border-zinc-200/20 rounded-xl text-xs">
                    <div>
                      <p className="text-[9px] text-zinc-400 uppercase font-black">Dates Space</p>
                      <p className="font-semibold text-[11px]">{selectedTrip.startDate} to {selectedTrip.endDate}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-400 uppercase font-black">Expense Tier</p>
                      <p className="font-extrabold text-emerald-500 text-[11px]">{selectedTrip.budget}</p>
                    </div>
                  </div>

                  {/* Day lists timelines */}
                  <div className="space-y-2 mb-4">
                    <p className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">Itinerary logs</p>
                    <div className="space-y-2.5 border-l-2 border-indigo-200 dark:border-slate-800 ml-2 pl-3 py-0.5 max-h-[170px] overflow-y-auto custom-scrollbar">
                      {selectedTrip.itinerary.map((it, idx) => (
                        <div key={idx} className="relative text-xs text-zinc-700 dark:text-slate-300">
                          <span className="absolute -left-[17.5px] top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600 border border-white"></span>
                          <p className="leading-relaxed bg-zinc-100/30 dark:bg-slate-900/20 p-2 rounded-lg">{it}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Leave Active squad handles */}
                  {profile && selectedTrip.hostId !== profile.id && trips.find(t => t.id === selectedTrip.id)?.groupSize && (
                    <button
                      onClick={(e) => handleLeaveTrip(selectedTrip.id, e)}
                      className="w-full text-center py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-500 text-xs font-bold rounded-xl transition-colors mt-2"
                    >
                      Leave Expedition Squad
                    </button>
                  )}
                </div>

                {/* Compatibility report module */}
                {profile && (
                  <AIMatchReport 
                    insights={aiInsights[selectedTrip.id] || null}
                    loading={aiLoading}
                    trip={selectedTrip}
                    user={profile}
                    onRunMatch={() => handleCalculateMatch(selectedTrip.id)}
                  />
                )}

              </aside>
            )}

            </motion.div>
          )}

          {/* ==================== SCREEN 2: ALL COMPARED MATCHING LAB $=$ */}
          {currentTab === 'ai-lab' && (
            <motion.div 
              key="ai-lab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="flex flex-col gap-6"
            >
            
            {/* Quick selectors row */}
            <div className={`${glassClass} p-6 border rounded-3xl shadow-md flex flex-col md:flex-row items-center justify-between gap-4`}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-indigo-600/10 rounded-xl flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-indigo-500" />
                </div>
                <div>
                  <h2 className="text-lg font-black">AI Compatibility Lab</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">Test synergy, budget levels, language and lifestyle alignment scores.</p>
                </div>
              </div>

              {/* Expedition selector drop */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <span className="text-xs font-bold whitespace-nowrap">Testing Expedition:</span>
                <select
                  value={labSelectedTripId}
                  onChange={(e) => setLabSelectedTripId(e.target.value)}
                  className={`flex-1 md:w-64 bg-slate-100 dark:bg-slate-900 border ${borderSubtle} rounded-xl px-3 py-2 text-xs font-bold outline-none`}
                >
                  {trips.map(tr => (
                    <option key={tr.id} value={tr.id}>{tr.destination} • {tr.title.slice(0,32)}...</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Split Screen Lab Board */}
            {currentLabTrip ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Lab Left Side: Traveler Comparison cards */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">Match Side-by-Side</h3>
                  
                  {/* Persona A: You */}
                  {profile && (
                    <div className={`${glassClass} rounded-2xl p-4.5 border relative overflow-hidden flex items-center gap-3.5`}>
                      <span className="text-3xl bg-zinc-200 dark:bg-slate-800 h-14 w-14 rounded-2xl flex items-center justify-center border border-zinc-300">
                        {profile.avatar}
                      </span>
                      <div>
                        <span className="text-[8px] tracking-widest uppercase font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">You (Traveler)</span>
                        <p className="text-sm font-extrabold mt-1 leading-none">{profile.name}</p>
                        <p className="text-[10px] text-zinc-400 mt-1">Age {profile.age} • {profile.budgetPreference} Tier</p>
                      </div>
                    </div>
                  )}

                  {/* Persona B: Host */}
                  <div className={`${glassClass} rounded-2xl p-4.5 border relative overflow-hidden flex items-center gap-3.5`}>
                    <span className="text-3xl bg-zinc-200 dark:bg-slate-800 h-14 w-14 rounded-2xl flex items-center justify-center border border-zinc-300">
                      {currentLabTrip.hostProfile.avatar}
                    </span>
                    <div>
                      <span className="text-[8px] tracking-widest uppercase font-extrabold text-amber-500 bg-amber-500/15 px-2 py-0.5 rounded">Host/Guide</span>
                      <p className="text-sm font-extrabold mt-1 leading-none">{currentLabTrip.hostProfile.name}</p>
                      <p className="text-[10px] text-zinc-400 mt-1">Age {currentLabTrip.hostProfile.age} • {currentLabTrip.budget} Tier</p>
                    </div>
                  </div>

                  {/* Domain Metrics bar overlay */}
                  <div className={`${glassClass} rounded-2xl p-5 border flex flex-col gap-4`}>
                    <h4 className="text-xs font-bold leading-none">Vibe Compatibility Scales</h4>
                    
                    {/* Gauge 1: Budget Level match */}
                    <div>
                      <div className="flex justify-between text-[11px] font-bold mb-1">
                        <span>Expense Alignment</span>
                        <span className="text-indigo-500">
                          {profile?.budgetPreference === currentLabTrip.budget ? '100%' : '55%'}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: profile?.budgetPreference === currentLabTrip.budget ? '100%' : '55%' }}
                        ></div>
                      </div>
                    </div>

                    {/* Gauge 2: Overlapping Interest Style tags */}
                    {profile && (
                      <div>
                        <div className="flex justify-between text-[11px] font-bold mb-1">
                          <span>Overlapping style tags</span>
                          <span className="text-indigo-500">
                            {Math.round((profile.travelStyle.filter(s => currentLabTrip.tags.includes(s)).length / profile.travelStyle.length) * 100) || '40'}%
                          </span>
                        </div>
                        <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full" 
                            style={{ width: `${Math.round((profile.travelStyle.filter(s => currentLabTrip.tags.includes(s)).length / profile.travelStyle.length) * 100) * 1.5 || 40}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Gauge 3: Language matching */}
                    {profile && (
                      <div>
                        <div className="flex justify-between text-[11px] font-bold mb-1">
                          <span>Languages Chemistry</span>
                          <span className="text-indigo-500">
                            {profile.languages.some(l => currentLabTrip.hostProfile.languages.includes(l)) ? '100%' : '35%'}
                          </span>
                        </div>
                        <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-amber-500 rounded-full" 
                            style={{ width: profile.languages.some(l => currentLabTrip.hostProfile.languages.includes(l)) ? '100%' : '35%' }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Lab Right Side: Gemini AI Compatibility Matrix outputs */}
                <div className="lg:col-span-8">
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-4">Deep Learning Syntheses Matrix</h3>
                  
                  {profile && (
                    <AIMatchReport 
                      insights={aiInsights[currentLabTrip.id] || null}
                      loading={aiLoading}
                      trip={currentLabTrip}
                      user={profile}
                      onRunMatch={() => handleCalculateMatch(currentLabTrip.id)}
                    />
                  )}
                </div>

              </div>
            ) : (
              <div className="py-20 text-center text-zinc-400">Loading trip expeditions data context...</div>
            )}

            </motion.div>
          )}

          {/* ==================== SCREEN 3: ADDS EXPEDITIONS IN HOST WORKPLACE $=$ */}
          {currentTab === 'host-trip' && (
            <motion.div 
              key="host-trip"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
            >
            
            <div className="mb-6">
              <h2 className="text-xl font-black">Expedition Planning Workspace</h2>
              <p className="text-xs text-zinc-400 mt-1">Design daily schedules, state max companion counts and budget targets in an interactive split pane.</p>
            </div>

            {/* Split screen design */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Side: Planning Board Form */}
              <form onSubmit={handlePublishTrip} className={`lg:col-span-7 ${glassClass} rounded-3xl p-6 border shadow-lg space-y-5`}>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title of trip */}
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Itinerary / Expedition Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Kyoto Cherry Blossom & Ancient Onsen Walk"
                      value={hostTitle}
                      onChange={(e) => setHostTitle(e.target.value)}
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>

                  {/* Destination targeted Spot */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Target Destination Spot</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Kyoto, Japan"
                      value={hostDestination}
                      onChange={(e) => setHostDestination(e.target.value)}
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>

                  {/* Budget Selector */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Budget Target level</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Budget', 'Moderate', 'Luxury'] as const).map(lev => (
                        <button
                          key={lev}
                          type="button"
                          onClick={() => setHostBudget(lev)}
                          className={`rounded-xl py-2 text-xs font-semibold border transition-all ${
                            hostBudget === lev 
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                              : 'bg-transparent text-zinc-600 dark:text-slate-400'
                          } ${borderSubtle}`}
                        >
                          {lev}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calendar Dates */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Depart Date</label>
                    <input 
                      type="date" 
                      required
                      value={hostStartDate}
                      onChange={(e) => setHostStartDate(e.target.value)}
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Return Date</label>
                    <input 
                      type="date" 
                      required
                      value={hostEndDate}
                      onChange={(e) => setHostEndDate(e.target.value)}
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>

                  {/* Max companions */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Max Companions Allowed</label>
                    <input 
                      type="number" 
                      required
                      min={2}
                      max={24}
                      value={hostMaxGroupSize}
                      onChange={(e) => setHostMaxGroupSize(Number(e.target.value))}
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>
                </div>

                {/* Short overview */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Short callout / Description Vibe</label>
                  <textarea 
                    rows={2}
                    placeholder="Give a fun overview of the trip style (food tours, high pacing trails or beach-side yoga sessions)..."
                    value={hostDescription}
                    onChange={(e) => setHostDescription(e.target.value)}
                    className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                  />
                </div>

                {/* Tag Iterators */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Tag Category Anchors</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. KyotoWalk, Temples, Foodie"
                      value={hostTagInput}
                      onChange={(e) => setHostTagInput(e.target.value)}
                      className={`flex-1 bg-transparent border ${borderSubtle} rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (hostTagInput.trim() && !hostTags.includes(hostTagInput.trim())) {
                            setHostTags([...hostTags, hostTagInput.trim()]);
                            setHostTagInput('');
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (hostTagInput.trim() && !hostTags.includes(hostTagInput.trim())) {
                          setHostTags([...hostTags, hostTagInput.trim()]);
                          setHostTagInput('');
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all"
                    >
                      Add Tag
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {hostTags.map(tg => (
                      <span 
                        key={tg} 
                        className="text-[9.5px] font-bold bg-zinc-200/50 dark:bg-slate-800 px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer hover:bg-rose-500/10 hover:text-rose-500"
                        onClick={() => setHostTags(hostTags.filter(item => item !== tg))}
                      >
                        #{tg} <X className="h-3 w-3 opacity-65" />
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timeline draft planner */}
                <div className={`border-t pt-4 ${borderSubtle}`}>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-2">Day-by-Day Timeline Planner</h4>
                  
                  <div className="space-y-2 mb-3 max-h-[140px] overflow-y-auto custom-scrollbar p-2 bg-slate-150/10 dark:bg-slate-905/30 rounded-xl">
                    {hostItinerary.map((itVal, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white/70 dark:bg-slate-900/80 px-3 py-2 border rounded-lg border-zinc-200/40 dark:border-slate-800 text-xs">
                        <span className="line-clamp-1 flex-1">{itVal}</span>
                        <button
                          type="button"
                          onClick={() => setHostItinerary(hostItinerary.filter((_, i) => i !== idx))}
                          className="text-zinc-400 hover:text-rose-500 p-0.5 ml-2"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. Day 4: Morning bullet train, visit scenic temples and taste traditional ramen..."
                      value={hostNewItineraryItem}
                      onChange={(e) => setHostNewItineraryItem(e.target.value)}
                      className={`flex-1 bg-transparent border ${borderSubtle} rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (hostNewItineraryItem.trim()) {
                            setHostItinerary([...hostItinerary, hostNewItineraryItem.trim()]);
                            setHostNewItineraryItem('');
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (hostNewItineraryItem.trim()) {
                          setHostItinerary([...hostItinerary, hostNewItineraryItem.trim()]);
                          setHostNewItineraryItem('');
                        }
                      }}
                      className="bg-indigo-500/15 text-indigo-650 hover:bg-indigo-500/25 px-4.5 py-2 rounded-xl text-xs font-bold font-mono transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider py-3.5 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/10 active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="h-4.5 w-4.5" /> Publish New Expedition Itinerary
                  </button>
                </div>

              </form>

              {/* Right Side: LIVE GLASS PREMIUM CARD PREVIEW */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">Live Glassmorphic Preview</h3>
                
                <div className={`${glassClass} border-indigo-500/40 hover:border-indigo-500 rounded-3xl p-6 border shadow-2xl space-y-4 font-sans relative overflow-hidden transition-all duration-300`}>
                  
                  {/* Glowing preview flag */}
                  <span className="absolute right-3 top-3 bg-indigo-600 text-white font-mono text-[8px] uppercase tracking-widest px-2 py-0.5 rounded">Interactive Pre-render</span>

                  <div>
                    <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2.5 py-0.5 rounded-md w-fit">
                      <MapPin className="h-2.5 w-2.5" /> {hostDestination || "Target Spot"}
                    </span>

                    <h3 className="text-xl font-black mt-3 leading-snug">
                      {hostTitle || "Expedition Title Preview"}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-2">
                      {hostDescription || "Your customized descriptive callout text will display here to companions..."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 bg-white/20 dark:bg-slate-900/30 border border-zinc-200/10 rounded-2xl text-[11px]">
                    <div>
                      <p className="text-[8px] text-zinc-400 uppercase font-black">Dates Period</p>
                      <p className="font-semibold">{hostStartDate || "YYYY-MM-DD"} to {hostEndDate || "YYYY-MM-DD"}</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-zinc-400 uppercase font-black">Finance Tier</p>
                      <p className="font-bold text-emerald-500">{hostBudget}</p>
                    </div>
                  </div>

                  {/* Day lists timelines preview */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-wider">Itinerary logs</p>
                    <div className="space-y-2 border-l-2 border-indigo-200 dark:border-slate-800 ml-2 pl-3">
                      {hostItinerary.slice(0, 3).map((itMsg, i) => (
                        <div key={i} className="text-xs text-zinc-500 leading-normal relative">
                          <span className="absolute -left-[16.5px] top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600 border border-white"></span>
                          <span className="line-clamp-1">{itMsg}</span>
                        </div>
                      ))}
                      {hostItinerary.length > 3 && (
                        <p className="text-[10px] text-indigo-400 font-bold ml-1">+{hostItinerary.length - 3} more days draft schedules...</p>
                      )}
                    </div>
                  </div>

                  {/* Quick Guide Indicator */}
                  <div className="pt-3.5 border-t border-zinc-150/10 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl bg-zinc-100 dark:bg-slate-800 h-8 w-8 rounded-lg flex items-center justify-center border border-zinc-200">
                        {profile?.avatar || "🎒"}
                      </span>
                      <div className="text-[10px]">
                        <p className="font-extrabold">{profile?.name || "Your Profile Name"}</p>
                        <p className="text-zinc-400 mt-0.5">Verified Guide Profile</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-zinc-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                      <Users className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="text-[10px] font-semibold">1/{hostMaxGroupSize} limit</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>

            </motion.div>
          )}

          {/* ==================== SCREEN: AI MULTIMODAL ROUTE PLANNER ==================== */}
          {currentTab === 'trip-planner' && (
            <motion.div 
              key="trip-planner"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
            >
              <AiTripPlanner />
            </motion.div>
          )}

          {/* ==================== SCREEN 4: MY PERSONAL TRAVEL DNA $=$ */}
          {currentTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
            >
            
            <div className="mb-6 flex items-center gap-3">
              <div className="h-10 w-10 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-500">
                <UserCheck className="h-5.5 w-5.5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-black">Manage Traveling DNA Profile</h2>
                <p className="text-xs text-zinc-400 mt-1">Refine travel preferences, spoken languages, and styles used by the smart alignment algorithms.</p>
              </div>
            </div>

            {profile ? (
              <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Side: Avatar selector and basic info fields */}
                <div className={`lg:col-span-8 p-6 ${glassClass} border rounded-3xl shadow-xl space-y-6`}>
                  
                  {/* Basic fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Display Name</label>
                      <input 
                        type="text" 
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Age</label>
                        <input 
                          type="number" 
                          required
                          min={18}
                          max={99}
                          value={editAge}
                          onChange={(e) => setEditAge(Number(e.target.value))}
                          className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Gender</label>
                        <select 
                          value={editGender}
                          onChange={(e) => setEditGender(e.target.value)}
                          className={`w-full bg-slate-100 dark:bg-slate-900 border ${borderSubtle} rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Non-Binary">Non-Binary</option>
                          <option value="Agender">Agender</option>
                          <option value="Prefer Not to Say">Prefer Not to Say</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Budget Level preference */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Target Finance Level Tolerance</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['Budget', 'Moderate', 'Luxury'] as const).map(lev => (
                        <button
                          key={lev}
                          type="button"
                          onClick={() => setEditBudget(lev)}
                          className={`rounded-xl py-2.5 text-xs font-bold border transition-all active:scale-95 ${
                            editBudget === lev 
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                              : 'bg-transparent text-zinc-650 dark:text-slate-400'
                          } ${borderSubtle}`}
                        >
                          {lev}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* About bio area */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Your Traveling Philosophy (Bio)</label>
                    <textarea 
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="e.g. Early-bird hiker who cherishes sunrise coffee over wild peaks..."
                      className={`w-full bg-transparent border ${borderSubtle} rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                  </div>

                  {/* Travel style chips selection */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">What is your Travel Signature Tags?</label>
                    <div className="flex flex-wrap gap-2">
                      {ACCESSIBLE_STYLES.map(st => {
                        const active = editStyles.includes(st);
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => toggleFormStyle(st)}
                            className={`px-3 py-1.5 rounded-xl text-xs border font-medium transition-all ${
                              active 
                                ? 'bg-indigo-600 text-white border-indigo-600' 
                                : 'bg-transparent border-zinc-200 dark:border-slate-800 text-zinc-600 dark:text-slate-400'
                            }`}
                          >
                            {st} {active && '✓'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Language chips toggles */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Linguistic Fluency</label>
                    <div className="flex flex-wrap gap-2">
                      {ACCESSIBLE_LANGUAGES.map(lang => {
                        const active = editLanguages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleFormLanguage(lang)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                              active 
                                ? 'bg-amber-600 text-white border-amber-600' 
                                : 'bg-transparent border-zinc-200 dark:border-slate-800 text-zinc-600 dark:text-slate-400'
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t dark:border-slate-800">
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all"
                    >
                      Update Traveling DNA DNA
                    </button>
                  </div>

                </div>

                {/* Right Side: Avatar selector & Quick feedback scorecard */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                  
                  {/* Custom Emojis panel */}
                  <div className={`${glassClass} border p-6 rounded-3xl shadow-xl flex flex-col items-center justify-center`}>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">Pick traveler emoji avatar</p>
                    <span className="text-6xl bg-zinc-150 dark:bg-slate-900 border shadow-md p-4 rounded-3xl mb-4 text-center select-none">{editAvatar}</span>
                    
                    <div className="grid grid-cols-4 gap-2.5 max-w-[190px]">
                      {AVATAR_POOL.map(av => (
                        <button
                          key={av}
                          type="button"
                          onClick={() => setEditAvatar(av)}
                          className={`text-2xl p-2 rounded-xl transition-all active:scale-90 ${
                            editAvatar === av 
                              ? 'bg-indigo-600/20 border-indigo-500 scale-110' 
                              : 'bg-transparent hover:bg-zinc-200/40 border-transparent'
                          } border`}
                        >
                          {av}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary card preview */}
                  <div className={`${glassClass} border p-6 rounded-3xl shadow-sm text-xs space-y-3`}>
                    <h4 className="font-extrabold uppercase text-[10px] tracking-wider text-zinc-400">Persona Synopsis preview</h4>
                    <p className="leading-relaxed opacity-85">
                      Hello, my name is <strong className="text-brand-indigo">{editName || 'Traveler'}</strong> and I am a <strong className="text-zinc-600 dark:text-slate-200">{editAge}</strong>-year-old {editGender.toLowerCase()} adventurer. I prioritize {editBudget.toLowerCase()} level experiences.
                    </p>
                    <p className="leading-relaxed opacity-75">
                      Speak fluently: {editLanguages.length > 0 ? editLanguages.join(', ') : 'no selections yet'}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {editStyles.map(sty => (
                        <span key={sty} className="text-[8px] font-black uppercase bg-brand-indigo/10 text-brand-indigo px-2 py-0.5 rounded">
                          {sty}
                        </span>
                      ))}
                    </div>
                  </div>

                </div>

              </form>
            ) : (
              <div className="py-20 text-center text-zinc-400">Loading user profile options...</div>
            )}

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Modern Global footer */}
      <footer className={`mt-16 w-full py-6 text-center text-xs dark:border-slate-800 border-t ${
        theme === 'dark' ? 'bg-slate-950/40 text-slate-500' : 'bg-white/40 text-zinc-400'
      }`}>
        <p>© 2026 WanderMatch Platforms Inc. Designed under premium Frosted Glass filters guidance.</p>
      </footer>

    </div>
  );
}
