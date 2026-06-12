/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  MapPin, Compass, ZoomIn, ZoomOut, Globe, Sparkles, Navigation, Key, HelpCircle, Layers, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Trip } from '../types';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';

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

// Simplified World Continent Outlines (Equirectangular Lat/Lng vertices)
const CONTINENTS = [
  // North America
  [
    { lat: 70, lng: -160 }, { lat: 72, lng: -100 }, { lat: 68, lng: -60 }, 
    { lat: 50, lng: -55 }, { lat: 35, lng: -75 }, { lat: 25, lng: -80 }, 
    { lat: 8, lng: -78 }, { lat: 18, lng: -95 }, { lat: 20, lng: -105 },
    { lat: 32, lng: -115 }, { lat: 48, lng: -125 }, { lat: 60, lng: -140 }
  ],
  // South America
  [
    { lat: 11, lng: -72 }, { lat: 5, lng: -50 }, { lat: -6, lng: -35 }, 
    { lat: -25, lng: -45 }, { lat: -54, lng: -68 }, { lat: -45, lng: -75 }, 
    { lat: -25, lng: -70 }, { lat: -3, lng: -80 }
  ],
  // Africa
  [
    { lat: 35, lng: -5 }, { lat: 31, lng: 32 }, { lat: 28, lng: 34 },
    { lat: 12, lng: 43 }, { lat: 10, lng: 51 }, { lat: -34, lng: 19 }, 
    { lat: -30, lng: 15 }, { lat: 5, lng: 10 }, { lat: 15, lng: -17 }
  ],
  // Europe & Asia (Eurasia)
  [
    { lat: 70, lng: -8 }, { lat: 72, lng: 20 }, { lat: 75, lng: 60 }, { lat: 71, lng: 165 },
    { lat: 60, lng: 170 }, { lat: 48, lng: 140 }, { lat: 35, lng: 140 }, { lat: 20, lng: 120 },
    { lat: 8, lng: 105 }, { lat: 5, lng: 100 }, { lat: 6, lng: 80 }, { lat: 22, lng: 68 },
    { lat: 12, lng: 45 }, { lat: 28, lng: 35 }, { lat: 40, lng: 26 }, { lat: 35, lng: -8 },
    { lat: 50, lng: -10 }, { lat: 60, lng: 2 }
  ],
  // United Kingdom
  [
    { lat: 58, lng: -7 }, { lat: 57, lng: -2 }, { lat: 50, lng: 1 }, { lat: 50, lng: -5 }
  ],
  // Japan (Main Islands)
  [
    { lat: 44, lng: 144 }, { lat: 38, lng: 140 }, { lat: 34, lng: 133 }, { lat: 35, lng: 139 }
  ],
  // Australia
  [
    { lat: -11, lng: 131 }, { lat: -14, lng: 143 }, { lat: -28, lng: 153 },
    { lat: -36, lng: 148 }, { lat: -34, lng: 115 }, { lat: -21, lng: 114 }
  ],
  // Greenland
  [
    { lat: 82, lng: -60 }, { lat: 70, lng: -15 }, { lat: 59, lng: -43 }, { lat: 72, lng: -55 }
  ]
];

// Helper to project coordinates consistently:
// Width: 800px, Height: 400px
const mapX = (lng: number) => ((lng + 180) / 360) * 800;
const mapY = (lat: number) => ((90 - lat) / 180) * 400;

// Render continent outlines to path coordinates
const CONTINENT_PATHS = CONTINENTS.map(points => {
  return points.map((p, i) => {
    return `${i === 0 ? 'M' : 'L'} ${mapX(p.lng).toFixed(1)} ${mapY(p.lat).toFixed(1)}`;
  }).join(' ') + ' Z';
});

// Accurate coordinates lookup mapping dictionary
export function getCoordinates(destination: string): { lat: number; lng: number } {
  const destLower = destination.toLowerCase();
  
  if (destLower.includes('tokyo') || destLower.includes('japan')) return { lat: 35.6762, lng: 139.6503 };
  if (destLower.includes('calafate') || destLower.includes('patagonia') || destLower.includes('argentina') || destLower.includes('chaltén')) return { lat: -50.3380, lng: -72.2618 };
  if (destLower.includes('samui') || destLower.includes('phangan') || destLower.includes('thailand')) return { lat: 9.5120, lng: 99.9953 };
  if (destLower.includes('bavaria') || destLower.includes('munich') || destLower.includes('germany')) return { lat: 48.1351, lng: 11.5820 };
  if (destLower.includes('marrakesh') || destLower.includes('morocco') || destLower.includes('merzouga')) return { lat: 31.6295, lng: -7.9811 };
  if (destLower.includes('kolkata') || destLower.includes('calcutta') || destLower.includes('bengal')) return { lat: 22.5726, lng: 88.3639 };
  if (destLower.includes('delhi')) return { lat: 28.6139, lng: 77.2090 };
  if (destLower.includes('mumbai') || destLower.includes('bombay') || destLower.includes('maharashtra')) return { lat: 19.0760, lng: 72.8777 };
  if (destLower.includes('bangalore') || destLower.includes('bengaluru') || destLower.includes('karnataka')) return { lat: 12.9716, lng: 77.5946 };
  if (destLower.includes('chennai') || destLower.includes('madras')) return { lat: 13.0827, lng: 80.2707 };
  if (destLower.includes('london') || destLower.includes('uk') || destLower.includes('united kingdom')) return { lat: 51.5074, lng: -0.1278 };
  if (destLower.includes('paris') || destLower.includes('france')) return { lat: 48.8566, lng: 2.3522 };
  if (destLower.includes('new york') || destLower.includes('nyc') || destLower.includes('jfk')) return { lat: 40.7128, lng: -74.0060 };
  if (destLower.includes('san francisco') || destLower.includes('sf')) return { lat: 37.7749, lng: -122.4194 };
  if (destLower.includes('los angeles') || destLower.includes('la')) return { lat: 34.0522, lng: -118.2437 };
  if (destLower.includes('singapore')) return { lat: 1.3521, lng: 103.8198 };
  if (destLower.includes('sydney') || destLower.includes('australia')) return { lat: -33.8688, lng: 151.2093 };
  if (destLower.includes('cairo') || destLower.includes('egypt')) return { lat: 30.0444, lng: 31.2357 };
  if (destLower.includes('cape town') || destLower.includes('south africa')) return { lat: -33.9249, lng: 18.4241 };
  if (destLower.includes('seoul') || destLower.includes('korea')) return { lat: 37.5665, lng: 126.9780 };
  if (destLower.includes('goa')) return { lat: 15.2993, lng: 74.1240 };
  if (destLower.includes('ladakh') || destLower.includes('leh')) return { lat: 34.1526, lng: 77.5771 };
  if (destLower.includes('kerala') || destLower.includes('munnar') || destLower.includes('alleppey')) return { lat: 10.0889, lng: 77.0595 };
  if (destLower.includes('jaipur') || destLower.includes('jaisalmer') || destLower.includes('rajasthan')) return { lat: 26.9124, lng: 75.7873 };
  if (destLower.includes('varanasi') || destLower.includes('uttar pradesh') || destLower.includes('sarnath')) return { lat: 25.3176, lng: 83.0062 };

  // Stable hashing lookup code for custom items
  let hash = 0;
  for (let i = 0; i < destLower.length; i++) {
    hash = destLower.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = 10 + (Math.abs(hash) % 25); // customized to fallback into Southern/Northern parts of India
  const lng = 68 + (Math.abs(hash >> 3) % 25);
  return { lat, lng };
}

// Read API keys from the environments safely
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '';

interface InteractiveMapProps {
  trips: Trip[];
  selectedTrip: Trip | null;
  onSelectTrip: (trip: Trip) => void;
  focusedTripId: string | null;
  onClearFocus: () => void;
  glassClass: string;
  theme: string;
}

export default function InteractiveMap({
  trips,
  selectedTrip,
  onSelectTrip,
  focusedTripId,
  onClearFocus,
  glassClass,
  theme
}: InteractiveMapProps) {
  // Mode selection: Toggle between 'vector' and 'google' (if key is valid)
  const [mapMode, setMapMode] = useState<'vector' | 'google'>(hasValidKey ? 'google' : 'vector');
  const [showKeyInstructions, setShowKeyInstructions] = useState(!hasValidKey);

  // Vector map viewport panning coordinate offsets & zoom level scale
  const [zoomCenter, setZoomCenter] = useState({ x: 400, y: 200 });
  const [zoomScale, setZoomScale] = useState(1);
  const [hoveredTrip, setHoveredTrip] = useState<Trip | null>(null);

  // Real Google Map parameters
  const [googleCenter, setGoogleCenter] = useState<{ lat: number; lng: number }>({ lat: 21.0, lng: 78.0 });
  const [googleZoom, setGoogleZoom] = useState<number>(5);

  // Quick panning focus updates when a target trip focuses:
  useEffect(() => {
    const focusTargetId = focusedTripId || selectedTrip?.id;
    if (focusTargetId) {
      const targetTrip = trips.find(t => t.id === focusTargetId);
      if (targetTrip) {
        const coords = getCoordinates(targetTrip.destination);
        
        // Update vector map coords
        const targetX = mapX(coords.lng);
        const targetY = mapY(coords.lat);
        setZoomCenter({ x: targetX, y: targetY });
        setZoomScale(3.0); // Zoom in on coordinates

        // Update google map coords
        setGoogleCenter(coords);
        setGoogleZoom(7);
      }
    } else {
      // Revert back
      setZoomCenter({ x: 400, y: 200 });
      setZoomScale(1);
      
      // Default center at central India
      setGoogleCenter({ lat: 21.0, lng: 78.0 });
      setGoogleZoom(5);
    }
  }, [focusedTripId, selectedTrip, trips]);

  const handleZoomIn = () => {
    if (mapMode === 'google') {
      setGoogleZoom(z => Math.min(z + 1, 18));
    } else {
      setZoomScale(prev => Math.min(prev + 0.5, 5));
    }
  };

  const handleZoomOut = () => {
    if (mapMode === 'google') {
      setGoogleZoom(z => Math.max(z - 1, 3));
    } else {
      setZoomScale(prev => {
        const next = prev - 0.5;
        if (next <= 1) {
          setZoomCenter({ x: 400, y: 200 });
          return 1;
        }
        return next;
       });
    }
  };

  const handleResetZoom = () => {
    if (mapMode === 'google') {
      setGoogleCenter({ lat: 21.0, lng: 78.0 });
      setGoogleZoom(5);
    } else {
      setZoomCenter({ x: 400, y: 200 });
      setZoomScale(1);
    }
    onClearFocus();
  };

  const handleFlyToRegion = (lat: number, lng: number, scale = 2.4) => {
    if (mapMode === 'google') {
      setGoogleCenter({ lat, lng });
      setGoogleZoom(6);
    } else {
      setZoomCenter({ x: mapX(lng), y: mapY(lat) });
      setZoomScale(scale);
    }
  };

  // Define some interesting regions presets focused mainly on India and high travel zones
  const regions = [
    { label: 'North India', lat: 31.0, lng: 77.0 },
    { label: 'Deccan & West', lat: 19.5, lng: 74.0 },
    { label: 'South India', lat: 10.5, lng: 77.0 },
    { label: 'Ganges Basin', lat: 25.5, lng: 83.0 }
  ];

  // Theme styling configurations
  const gridStroke = theme === 'dark' ? 'rgba(79, 70, 229, 0.08)' : 'rgba(0, 0, 0, 0.04)';
  const continentFill = theme === 'dark' ? 'fill-slate-900/60 stroke-indigo-500/20' : 'fill-slate-100/80 stroke-zinc-300';
  const gridLabelColor = theme === 'dark' ? 'text-slate-600' : 'text-zinc-400';

  return (
    <div className={`${glassClass} rounded-2xl border p-4 shadow-sm flex flex-col gap-4 overflow-hidden relative group`} id="interactive-map-workspace">
      {/* Upper Tracker Dashboard Overlay */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-3 pb-3 border-b border-zinc-205/60 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 text-indigo-500 rounded-lg">
            <Globe className="h-4 w-4 animate-spin-slow text-indigo-500" />
          </div>
          <div>
            <h3 className="text-sm font-black flex items-center gap-1.5">
              Indian Subcontinent Regional Radar
              <span className="text-[9.5px]/none bg-teal-500/15 text-teal-600 dark:text-teal-400 font-extrabold px-1.5 py-1 rounded uppercase tracking-wider">
                {mapMode === 'google' ? 'Google Maps' : 'Vector Feed'}
              </span>
            </h3>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
              Real-time Indian visual coordinates • {trips.length} Saved Expeditions
            </p>
          </div>
        </div>

        {/* Map Mode selector & Zoom Actions */}
        <div className="flex flex-wrap items-center gap-2 self-end xl:self-auto">
          {/* Toggle Map Mode */}
          <div className="flex bg-zinc-100/80 dark:bg-slate-900/80 p-0.5 rounded-lg border border-zinc-200/10 text-[9.5px] font-bold">
            <button
              onClick={() => setMapMode('vector')}
              className={`px-2.5 py-1 rounded-md transition-all ${mapMode === 'vector' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
            >
              Vector Feed
            </button>
            <button
              onClick={() => {
                if (hasValidKey) {
                  setMapMode('google');
                } else {
                  setShowKeyInstructions(true);
                }
              }}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${mapMode === 'google' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
              title={!hasValidKey ? "Add your Google Maps API key to unlock premium maps" : undefined}
            >
              ⭐ live Satellite
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1">
            {regions.map(r => (
              <button
                key={r.label}
                onClick={() => handleFlyToRegion(r.lat, r.lng, 3.2)}
                className="text-[9px] hover:bg-indigo-500 hover:text-white border border-zinc-200/30 px-1.5 py-1 rounded font-bold dark:border-slate-800 transition-all bg-white/5 text-zinc-500 dark:text-slate-400"
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="w-[1px] h-3 bg-zinc-250 dark:bg-slate-800 mx-1" />
          
          <div className="flex items-center gap-1 bg-zinc-100/40 dark:bg-slate-900/20 px-1 rounded-lg border border-zinc-200/5">
            <button
              onClick={handleZoomIn}
              className="p-1 text-zinc-500 dark:text-slate-450 hover:text-indigo-500 dark:hover:text-indigo-450 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-1 text-zinc-500 dark:text-slate-450 hover:text-indigo-500 dark:hover:text-indigo-450 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="text-[8.5px] font-black uppercase tracking-wider px-2 py-1 text-indigo-500 hover:text-indigo-600"
              title="Reset Radar Viewport"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Actual Map Canvas Frame */}
      <div className="relative w-full h-[350px] bg-slate-50 dark:bg-slate-950/80 rounded-xl overflow-hidden border border-zinc-250/20 dark:border-slate-850">
        
        {/* Dynamic Map Body Switches */}
        {mapMode === 'google' && hasValidKey ? (
          <div className="w-full h-full min-h-[350px]">
            <APIProvider apiKey={API_KEY} version="weekly">
              <Map
                center={googleCenter}
                zoom={googleZoom}
                onCameraChanged={(ev: any) => {
                  if (ev.detail && ev.detail.center) {
                    setGoogleCenter(ev.detail.center);
                  }
                  if (ev.detail && typeof ev.detail.zoom === 'number') {
                    setGoogleZoom(ev.detail.zoom);
                  }
                }}
                mapId="DEMO_MAP_ID"
                style={{ width: '100%', height: '100%' }}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                gestureHandling="cooperative"
                disableDefaultUI={false}
              >
                {trips.map((trip) => {
                  const coords = getCoordinates(trip.destination);
                  const isSelected = selectedTrip?.id === trip.id;
                  const isFocused = focusedTripId === trip.id;
                  
                  return (
                    <AdvancedMarker
                      key={trip.id}
                      position={coords}
                      title={trip.title}
                      onClick={() => onSelectTrip(trip)}
                    >
                      <Pin
                        background={isSelected || isFocused ? "#eb5757" : "#4f46e5"}
                        glyphColor="#ffffff"
                        borderColor="#ffffff"
                        scale={isSelected || isFocused ? 1.25 : 0.95}
                      />
                    </AdvancedMarker>
                  );
                })}

                {selectedTrip && (
                  <InfoWindow
                    position={getCoordinates(selectedTrip.destination)}
                    onCloseClick={() => onClearFocus()}
                  >
                    <div className="text-zinc-900 text-left p-1 max-w-[210px] sm:max-w-[240px] leading-snug font-sans pointer-events-auto">
                      {/* Interactive Scenery image inside InfoWindow */}
                      <div className="h-18 w-full rounded-lg overflow-hidden relative mb-2 bg-zinc-100 shadow-sm">
                        <img 
                          src={getDestinationPhotoUrl(selectedTrip.destination)} 
                          alt={selectedTrip.destination} 
                          className="w-full h-full object-cover select-none"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                        <div className="absolute bottom-1 left-2 flex items-center gap-1 text-[9px] font-black tracking-wide text-zinc-100 drop-shadow">
                          📍 {selectedTrip.destination.split(',')[0]}
                        </div>
                      </div>

                      {/* Header details with Region and Cost Tiers */}
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[8px] font-black uppercase bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded tracking-wider truncate max-w-[120px]">
                          ✈ {selectedTrip.destination.split(',').slice(-1)[0].trim()}
                        </span>
                        <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100 shrink-0">
                          {selectedTrip.budget}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-[11px] text-zinc-900 leading-tight line-clamp-2 mb-1.5 hover:text-indigo-600 transition-colors pr-1">
                        {selectedTrip.title}
                      </h4>

                      {/* Guide and Coordinator detail row */}
                      <div className="mt-2 pt-2 border-t border-zinc-200/60 flex items-center gap-2">
                        <span className="text-sm bg-zinc-100/80 h-7 w-7 flex items-center justify-center rounded-xl border border-zinc-200/50 shrink-0 select-none">
                          {selectedTrip.hostProfile.avatar}
                        </span>
                        <div className="text-[9px] leading-tight flex-1">
                          <p className="font-extrabold text-zinc-800 truncate">{selectedTrip.hostProfile.name}</p>
                          <p className="text-zinc-400 text-[8px] mt-0.5 font-bold truncate">Dates: {selectedTrip.startDate} to {selectedTrip.endDate}</p>
                        </div>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            </APIProvider>
          </div>
        ) : (
          /* SVG Vector Map fallback */
          <svg
            viewBox="0 0 800 400"
            className="w-full h-full select-none"
          >
            {/* Definitions for grids patterns */}
            <defs>
              <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill={theme === 'dark' ? 'rgba(79, 102, 241, 0.15)' : 'rgba(0,0,0,0.06)'} />
              </pattern>
            </defs>

            {/* Grid Background Patterns */}
            <rect width="800" height="400" fill="url(#dot-grid)" />

            {/* Equirectangular Grid Lines (Lat / Lng) */}
            {[-120, -60, 0, 60, 120].map((lng) => {
              const cx = mapX(lng);
              return (
                <g key={`lng-${lng}`}>
                  <line x1={cx} y1="0" x2={cx} y2="400" stroke={gridStroke} strokeWidth="1" strokeDasharray={lng === 0 ? "0" : "2,3"} />
                  <text x={cx + 3} y="392" fontSize="7" className={`${gridLabelColor} font-mono fill-current opacity-70`}>{lng}°</text>
                </g>
              );
            })}
            {[-45, -20, 0, 20, 45].map((lat) => {
              const cy = mapY(lat);
              return (
                <g key={`lat-${lat}`}>
                  <line x1="0" y1={cy} x2="800" y2={cy} stroke={gridStroke} strokeWidth="1" strokeDasharray={lat === 0 ? "0" : "2,3"} />
                  <text x="3" y={cy - 4} fontSize="7" className={`${gridLabelColor} font-mono fill-current opacity-70`}>{lat}° {lat >= 0 ? 'N' : 'S'}</text>
                </g>
              );
            })}

            {/* Pan and Zoom camera group */}
            <g 
              transform={`translate(${400 - zoomCenter.x * zoomScale}, ${200 - zoomCenter.y * zoomScale}) scale(${zoomScale})`} 
              className="transition-transform duration-500 ease-out"
            >
              {/* Minimal Continent Outlines */}
              {CONTINENT_PATHS.map((path, idx) => (
                <path
                  key={`continent-${idx}`}
                  d={path}
                  className={`${continentFill} transition-all duration-300`}
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Glowing active pinpoint tracking vectors */}
              {trips.map((trip) => {
                const coords = getCoordinates(trip.destination);
                const cx = mapX(coords.lng);
                const cy = mapY(coords.lat);
                const isSelected = selectedTrip?.id === trip.id;
                const isFocused = focusedTripId === trip.id;

                return (
                  <g 
                    key={`trip-pin-${trip.id}`}
                    onClick={() => {
                      onSelectTrip(trip);
                    }}
                    onMouseEnter={() => setHoveredTrip(trip)}
                    onMouseLeave={() => setHoveredTrip(null)}
                    className="cursor-pointer group"
                  >
                    {/* Ping highlight ring around focused and selected pins */}
                    {(isSelected || isFocused) && (
                      <circle 
                        cx={cx} 
                        cy={cy} 
                        r={isFocused ? "18" : "12"} 
                        className="fill-indigo-500/10 stroke-indigo-500 animate-ping opacity-75 pointer-events-none" 
                      />
                    )}
                    {/* Outer shadow/backdrop dot */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? "7" : "5"}
                      className="fill-white stroke-zinc-400 stroke-[0.5] shadow-lg"
                    />
                    {/* Core glowing marker */}
                    <circle 
                      cx={cx} 
                      cy={cy} 
                      r={isSelected ? "4.5" : "3"} 
                      className={`${
                        isSelected 
                          ? 'fill-indigo-600 stroke-indigo-200 dark:stroke-indigo-300' 
                          : 'fill-indigo-400 group-hover:fill-indigo-500'
                      } transition-colors duration-200`}
                    />
                    {/* Tooltip or simple tag if hover on region */}
                    {hoveredTrip?.id === trip.id && (
                      <foreignObject x={cx + 8} y={cy - 16} width="125" height="35" className="overflow-visible pointer-events-none z-50">
                        <div className="bg-slate-900 border border-slate-750 text-white rounded px-1.5 py-1 text-[8.5px] font-black leading-tight shadow-md max-w-[120px] truncate animate-fadeIn">
                          <p className="truncate text-indigo-400 flex items-center gap-0.5">✈ {trip.destination.split(',')[0]}</p>
                          <p className="truncate font-light text-[7.5px] tracking-tight">{trip.title}</p>
                        </div>
                      </foreignObject>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        )}

        {/* Local Setup Instructions overlay inside map canvas (if enabled & key is missing) */}
        {showKeyInstructions && !hasValidKey && (
          <div className="absolute inset-x-4 top-4.5 max-w-md mx-auto bg-slate-950/95 border border-amber-500/20 text-white p-4.5 rounded-xl backdrop-blur-md shadow-2xl animate-scaleUp z-50">
            <div className="flex gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg self-start">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="font-extrabold text-xs text-amber-400 flex items-center justify-between">
                  Google Maps API Key Needed
                  <button 
                    onClick={() => setShowKeyInstructions(false)}
                    className="text-zinc-500 hover:text-white px-1.5 py-0.5 font-bold transition-colors text-[10px]"
                  >
                    Close
                  </button>
                </h4>
                <p className="text-[10.5px] text-zinc-300 leading-relaxed mt-1">
                  Activate premium high-resolution road and satellite explorer maps dynamically:
                </p>
                <ol className="text-[10px] text-zinc-400 space-y-1 mt-2.5 list-decimal pl-4.5">
                  <li className="leading-tight"><a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline font-bold hover:text-indigo-300">Generate a Google Maps API Key</a></li>
                  <li className="leading-tight">Open <strong>Settings</strong> (⚙️ gear icon, top-right panel)</li>
                  <li className="leading-tight">Select <strong>Secrets</strong> and add <code>GOOGLE_MAPS_PLATFORM_KEY</code></li>
                  <li className="leading-tight">Paste the key and press Enter. The live road track will unlock automatically!</li>
                </ol>
                <div className="flex gap-2.5 mt-4 pt-3 border-t border-zinc-800/80">
                  <button 
                    onClick={() => {
                      // Trigger prompt popup reference in code to trigger AI Studio's key setup helper
                      const temp = process.env.GOOGLE_MAPS_PLATFORM_KEY;
                      setShowKeyInstructions(false);
                    }}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[9.5px]/none rounded-lg transition-all shadow"
                  >
                    Activate Key Helper
                  </button>
                  <button 
                    onClick={() => {
                      setMapMode('vector');
                      setShowKeyInstructions(false);
                    }}
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 font-bold text-[9.5px]/none rounded-lg text-zinc-300"
                  >
                    Use Vector Fallback Map
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hover/Focal details widget anchored inside the bottom corner of the map */}
        {(selectedTrip || hoveredTrip || focusedTripId) && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs bg-slate-950/85 border border-slate-800 text-white p-3 rounded-xl backdrop-blur shadow-xl animate-fadeIn text-[11px] flex flex-col gap-1.5 z-40">
            {(() => {
              const activeTrip = hoveredTrip || trips.find(t => t.id === focusedTripId) || selectedTrip;
              if (!activeTrip) return null;
              const coords = getCoordinates(activeTrip.destination);
              return (
                <>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1">
                    <span className="font-extrabold text-indigo-400 text-[10px] flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Pinpoint Tracked
                    </span>
                    <span className="font-mono text-[9px] text-slate-500">
                      {Math.abs(coords.lat).toFixed(2)}°{coords.lat >= 0 ? 'N' : 'S'}, {Math.abs(coords.lng).toFixed(2)}°{coords.lng >= 0 ? 'E' : 'W'}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-200 truncate leading-tight select-all">{activeTrip.title}</h4>
                  <p className="text-slate-400 line-clamp-1">Destination: <span className="text-white font-medium">{activeTrip.destination}</span></p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                    <span>Budget: {activeTrip.budget}</span>
                    <span className="text-indigo-300 font-semibold">{activeTrip.hostProfile.name}</span>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Floating Instructions prompt helper indicator */}
      {!hasValidKey && mapMode === 'vector' && (
        <div className="text-[10px] text-indigo-500/80 dark:text-indigo-400/80 dark:bg-indigo-950/20 bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-500/10 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-left font-medium">
            <Sparkles className="h-3.5 w-3.5" /> 
            You are view-tracking in <strong>Vector Feed</strong>. Unlock standard high-res satellite Google Maps with custom markers at any time.
          </span>
          <button 
            onClick={() => {
              setShowKeyInstructions(true);
            }} 
            className="text-[9.5px] px-2 py-1 hover:bg-indigo-500 hover:text-white border border-indigo-500/20 rounded font-black uppercase transition-all"
          >
            Setup Guide
          </button>
        </div>
      )}
    </div>
  );
}
