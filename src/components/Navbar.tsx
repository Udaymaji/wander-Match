/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, User, Sparkles, PlusCircle, Sun, Moon, Calendar, Flame, Navigation } from 'lucide-react';
import { UserProfile } from '../types';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  profile: UserProfile;
  currentTab: string;
  onChangeTab: (tab: string) => void;
}

export default function Navbar({ profile, currentTab, onChangeTab }: NavbarProps) {
  const { theme, toggleTheme, accent, setAccent } = useTheme();

  return (
    <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-all duration-300 ${
      theme === 'dark' 
        ? 'border-slate-800/80 bg-slate-950/75 text-slate-100' 
        : 'border-slate-200/80 bg-white/75 text-slate-900'
    }`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
            <Compass className="h-5.5 w-5.5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 leading-none">
              WanderMatch 
              <span className="hidden sm:inline-block text-[9px] uppercase font-bold tracking-widest bg-amber-500 text-white px-2 py-0.5 rounded-full">
                AI Match
              </span>
            </h1>
            <p className="text-[10px] text-zinc-400 mt-1 hidden sm:block">Modern Companion Analytics & Itinerary Match</p>
          </div>
        </div>

        {/* Navigation Tabs (Pages) - Ultra Modern Layout */}
        <nav className="flex items-center gap-1 bg-zinc-100/80 dark:bg-slate-900/60 p-1 rounded-xl">
          {[
            { id: 'explore', label: 'Explore', icon: Compass },
            { id: 'ai-lab', label: 'AI Match Lab', icon: Sparkles },
            { id: 'trip-planner', label: 'AI Route Planner', icon: Navigation },
            { id: 'host-trip', label: 'Host Planner', icon: Calendar },
            { id: 'profile', label: 'My Persona', icon: User },
          ].map((tab) => {
            const ActiveIcon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400'
                }`}
              >
                <ActiveIcon className="h-4 w-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Controls & Theme Toggle */}
        <div className="flex items-center gap-2.5">
          
          {/* Color Palette Picker */}
          <div className="flex items-center gap-1.5 p-1 bg-zinc-100/80 dark:bg-slate-900/60 rounded-xl border border-zinc-200/25">
            {[
              { id: 'royal-indigo', name: 'Royal Indigo', color: '#6366f1' },
              { id: 'emerald-oasis', name: 'Emerald Oasis', color: '#10b981' },
              { id: 'cyber-rose', name: 'Cyber Rose', color: '#f43f5e' },
              { id: 'desert-sunset', name: 'Desert Sunset', color: '#f59e0b' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setAccent(p.id as any)}
                className={`w-4 h-4 rounded-full transition-all duration-300 active:scale-75 ${
                  accent === p.id 
                    ? 'ring-1.5 ring-offset-1 ring-indigo-500 scale-110 shadow-sm' 
                    : 'opacity-70 hover:opacity-100 hover:scale-105'
                }`}
                style={{ backgroundColor: p.color }}
                title={p.name}
              />
            ))}
          </div>

          {/* Theme switcher */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-all active:scale-90 ${
              theme === 'dark' 
                ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-amber-400' 
                : 'border-slate-200 bg-white hover:bg-slate-50 text-indigo-600'
            }`}
            title="Toggle theme styling"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Quick profile status indicator */}
          <div className="hidden lg:flex items-center gap-2 text-right">
            <div className="text-xs">
              <p className="font-extrabold">{profile.name}</p>
              <p className="text-[9px] text-indigo-500 dark:text-indigo-400 font-semibold">{profile.budgetPreference} Tier</p>
            </div>
            <div className={`text-xl h-8 w-8 rounded-lg flex items-center justify-center border ${
              theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}>
              {profile.avatar}
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
