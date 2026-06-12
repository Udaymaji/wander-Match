/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Compass, Eye, AlertTriangle, CheckCircle, Flame, ArrowRight, Lightbulb, TrendingUp } from 'lucide-react';
import { AIInsights, Trip, UserProfile } from '../types';
import { useTheme } from '../context/ThemeContext';

interface AIMatchReportProps {
  insights: AIInsights | null;
  loading: boolean;
  trip: Trip;
  user: UserProfile;
  onRunMatch: () => void;
}

export default function AIMatchReport({ insights, loading, trip, user, onRunMatch }: AIMatchReportProps) {
  const { theme } = useTheme();
  
  const cardBgStyle = theme === 'dark' 
    ? 'glass-dark text-slate-100 border-slate-800 bg-slate-950/70' 
    : 'glass-light text-slate-950 border-slate-200 bg-white/70';

  const subCardBg = theme === 'dark' 
    ? 'bg-slate-900/60 border-slate-800' 
    : 'bg-white/60 border-slate-200/50';

  const secondaryText = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const headingText = theme === 'dark' ? 'text-slate-100' : 'text-slate-900';

  return (
    <div className={`p-6 rounded-3xl border shadow-xl relative overflow-hidden transition-all duration-300 ${cardBgStyle}`}>
      
      {/* Decorative Glows */}
      <div className="absolute -right-16 -top-16 w-32 h-32 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -left-16 -bottom-16 w-32 h-32 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/15 text-indigo-400 text-[10px] font-black uppercase tracking-wider rounded-full">
            <Sparkles className="h-3 w-3 animate-spin text-indigo-400" /> AI Compatibility Engine
          </span>
          {insights && (
            <span className="text-[10px] font-mono opacity-50">
              gemini-3.5-flash
            </span>
          )}
        </div>
        <h3 className={`text-base font-extrabold tracking-tight leading-none ${headingText}`}>
          Companion Chemistry Matrix
        </h3>
        <p className={`text-xs mt-2 leading-relaxed ${secondaryText}`}>
          Compare styles with Host <strong className="font-extrabold text-indigo-500">{trip.hostProfile.name}</strong> to project potential harmony.
        </p>
      </div>

      {/* Dynamic Compatibility Outcome */}
      <div className="my-4">
        {loading ? (
          <div className="space-y-4 animate-pulse pointer-events-none select-none">
            {/* Main Score Radial Indicator Skeleton */}
            <div className={`flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border ${subCardBg} opacity-75`}>
              {/* Score circle skeleton */}
              <div className="h-16 w-16 rounded-full bg-zinc-200/60 dark:bg-slate-800/80 flex items-center justify-center shrink-0">
                <div className="h-10 w-10 rounded-full bg-zinc-300/40 dark:bg-slate-700/60"></div>
              </div>
              
              {/* Score details skeleton */}
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div className="flex gap-1.5 justify-center sm:justify-start">
                  <div className="h-4 w-16 bg-zinc-300/60 dark:bg-slate-700/60 rounded"></div>
                  <div className="h-4 w-20 bg-zinc-250/60 dark:bg-slate-750/60 rounded"></div>
                </div>
                <div className="h-3.5 w-5/6 bg-zinc-200/50 dark:bg-slate-800/50 rounded mx-auto sm:mx-0"></div>
                <div className="h-3.5 w-3/4 bg-zinc-200/50 dark:bg-slate-800/50 rounded mx-auto sm:mx-0"></div>
              </div>
            </div>

            {/* Smart Actionable Tips Skeleton */}
            <div className="space-y-2">
              <div className="h-4 w-28 bg-zinc-200/60 dark:bg-slate-800/60 rounded"></div>
              <div className={`p-4 rounded-xl border space-y-3 ${subCardBg} opacity-75`}>
                <div className="flex gap-2.5 items-start">
                  <div className="h-5 w-5 rounded bg-zinc-250/60 dark:bg-slate-750/60 shrink-0"></div>
                  <div className="h-3.5 w-4/5 bg-zinc-200/50 dark:bg-slate-800/50 rounded mt-1"></div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="h-5 w-5 rounded bg-zinc-250/60 dark:bg-slate-750/60 shrink-0"></div>
                  <div className="h-3.5 w-5/6 bg-zinc-200/50 dark:bg-slate-800/50 rounded mt-1"></div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="h-5 w-5 rounded bg-zinc-250/60 dark:bg-slate-750/60 shrink-0"></div>
                  <div className="h-3.5 w-2/3 bg-zinc-200/50 dark:bg-slate-800/50 rounded mt-1"></div>
                </div>
              </div>
            </div>
          </div>
        ) : insights ? (
          <div className="space-y-4">
            
            {/* Main Score Radial Indicator */}
            <div className={`flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border ${subCardBg}`}>
              
              {/* Score Arc */}
              <div className="relative flex items-center justify-center h-20 w-20 flex-shrink-0">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    className="stroke-zinc-150 dark:stroke-slate-800 fill-none"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    className="stroke-indigo-500 fill-none transition-all duration-1000 ease-out"
                    strokeWidth="5"
                    strokeDasharray={2 * Math.PI * 28}
                    strokeDashoffset={(2 * Math.PI * 28) * (1 - insights.compatibilityScore / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black leading-none">
                    {insights.compatibilityScore}%
                  </span>
                  <span className="text-[8px] font-extrabold uppercase tracking-widest opacity-60">Match</span>
                </div>
              </div>

              {/* Dynamic Assessment */}
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1 mb-2">
                  {insights.aiBadges?.map(badge => (
                    <span 
                      key={badge}
                      className="bg-indigo-600 text-white font-black text-[8px] uppercase tracking-wider px-2 py-0.5 rounded"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
                <p className={`text-xs leading-normal font-medium ${secondaryText}`}>
                  {insights.compatibilityExplanation}
                </p>
              </div>
            </div>

            {/* Smart Actionable Tips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 opacity-60">
                <Lightbulb className="h-3 w-3 text-amber-500" /> Companion Advisory
              </span>
              <div className={`p-4 rounded-xl border text-xs space-y-2.5 ${subCardBg}`}>
                {insights.aiFeedback.split('\n').map((tip, i) => {
                  if (!tip.trim()) return null;
                  return (
                    <div key={i} className="flex gap-2 items-start text-xs leading-normal">
                      <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-indigo-500 text-white text-[10px] font-black flex-shrink-0">
                        {i + 1}
                      </span>
                      <p className="flex-1 opacity-90">{tip.replace(/^\d+[\.\s\-]+/, '')}</p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        ) : (
          <div className="border border-dashed border-indigo-500/30 rounded-2xl p-6 text-center bg-indigo-500/[0.02]">
            <TrendingUp className="h-8 w-8 text-indigo-400 mx-auto opacity-75 mb-3" />
            <p className={`text-xs max-w-sm mx-auto leading-relaxed ${secondaryText}`}>
              Generate an immersive match metrics report instantly. Compares budget tolerances, travel language skills, and scheduled agenda pacing.
            </p>
            <button
              onClick={onRunMatch}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 active:scale-95"
            >
              Analyze Partner Compatibility <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Synchronized Properties */}
      <div className={`mt-4 pt-3.5 border-t flex items-center justify-between text-[10px] font-medium opacity-70 ${
        theme === 'dark' ? 'border-slate-800' : 'border-slate-100'
      }`}>
        <div>
          <span>Your styles: </span>
          <strong className={theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}>
            {user.travelStyle.slice(0, 2).join(', ')}...
          </strong>
        </div>
        <div>
          <span>Budget Sync: </span>
          <strong className={user.budgetPreference === trip.budget ? 'text-emerald-500' : 'text-amber-500'}>
            {user.budgetPreference === trip.budget ? 'Perfect Alignment' : 'Tolerance Needed'}
          </strong>
        </div>
      </div>

    </div>
  );
}
