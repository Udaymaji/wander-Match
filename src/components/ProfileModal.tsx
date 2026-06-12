/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Save, Sparkles, Check, Heart } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (updated: UserProfile) => Promise<void>;
}

const AVATAR_OPTIONS = ["🏃‍♂️", "🧗‍♀️", "🏄‍♂️", "✈️", "🌸", "🏝️", "🥨", "🐪", "🎒", "📸", "🧘‍♀️", "🍕"];

const STYLE_OPTIONS = [
  "Hiking", "Photography", "Adventure", "Street Food", "Backpacker", 
  "Culture", "Chill", "Beach", "Nightlife", "Yoga", "History", "Eco Tourism"
];

const LANGUAGE_OPTIONS = [
  "English", "Spanish", "Japanese", "German", "Thai", "Arabic", "French", "Italian", "Hindi", "Mandarin"
];

export default function ProfileModal({ isOpen, onClose, profile, onSave }: ProfileModalProps) {
  if (!isOpen) return null;

  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [bio, setBio] = useState(profile.bio);
  const [age, setAge] = useState(profile.age);
  const [gender, setGender] = useState(profile.gender);
  const [budget, setBudget] = useState(profile.budgetPreference);
  const [styles, setStyles] = useState<string[]>(profile.travelStyle);
  const [languages, setLanguages] = useState<string[]>(profile.languages);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const toggleStyle = (style: string) => {
    if (styles.includes(style)) {
      setStyles(styles.filter(s => s !== style));
    } else {
      setStyles([...styles, style]);
    }
  };

  const toggleLanguage = (lang: string) => {
    if (languages.includes(lang)) {
      setLanguages(languages.filter(l => l !== lang));
    } else {
      setLanguages([...languages, lang]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...profile,
        name,
        avatar,
        bio,
        age: Number(age),
        gender,
        budgetPreference: budget,
        travelStyle: styles,
        languages
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm transition-all">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative border-b border-zinc-100 bg-zinc-50/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-1.5">
                <Heart className="h-5 w-5 text-indigo-500 fill-indigo-100" /> Manage Your Travel Persona
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Customize your bio, budget, and travel styles to optimize the AI matchmaking engine.
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
          {/* Avatar & Core Attributes */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <label className="text-xs font-semibold text-zinc-500 mb-3 block">Choose Avatar</label>
              <div className="text-5xl mb-4 bg-white shadow-sm p-4 rounded-2xl border border-zinc-200/50">
                {avatar}
              </div>
              <div className="grid grid-cols-4 gap-2 max-w-[160px]">
                {AVATAR_OPTIONS.map(char => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => setAvatar(char)}
                    className={`text-xl p-1.5 rounded-lg transition-all active:scale-90 ${avatar === char ? 'bg-indigo-100 border border-indigo-400 scale-110' : 'bg-white hover:bg-zinc-100 border border-transparent'}`}
                  >
                    {char}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-800 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. Alex Mercer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Age</label>
                  <input
                    type="number"
                    required
                    min={18}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Gender ID</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Agender">Agender</option>
                    <option value="Prefer Not to Say">Prefer Not to Say</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Preferred Budget Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Budget', 'Moderate', 'Luxury'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setBudget(level)}
                      className={`rounded-xl py-2.5 text-xs font-semibold border transition-all active:scale-95 ${budget === level ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10' : 'bg-white border-zinc-200 hover:border-zinc-300 text-zinc-700'}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About / Bio */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Your Travel Philosophy (Bio)</label>
            <textarea
              required
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-800 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="Tell others what makes you a great companion! Do you rise early? Love street food? Care deeply about budget tracking?"
            />
          </div>

          {/* Travel Styles Toggle */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2.5">What Styles Represent You?</label>
            <div className="flex flex-wrap gap-2">
              {STYLE_OPTIONS.map(style => {
                const active = styles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleStyle(style)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all active:scale-95 ${active ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'}`}
                  >
                    {style}
                    {active && <Check className="h-3 w-3 inline ml-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Languages spoken */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2.5">Languages Spoken</label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map(lang => {
                const active = languages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all active:scale-95 ${active ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white text-zinc-600 border-zinc-100 hover:border-zinc-200'}`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 bg-white">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl px-4 py-2.5 text-xs font-bold text-zinc-500 hover:bg-zinc-100 transition-colors disabled:opacity-55"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || success}
              className={`flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold text-white transition-all shadow-md active:scale-95 ${success ? 'bg-emerald-600 shadow-emerald-600/10' : 'bg-indigo-600 shadow-indigo-600/10 hover:bg-indigo-500 hover:shadow-indigo-600/20'} disabled:opacity-55`}
            >
              {success ? (
                <>
                  <Check className="h-4 w-4 animate-bounce" /> Persona Updated!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> {saving ? "Saving Changes..." : "Save Preferences"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
