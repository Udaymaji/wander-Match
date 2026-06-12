/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Calendar, MapPin, Users, Settings, Tag, Plus, Check } from 'lucide-react';
import { Trip } from '../types';

interface AddTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (tripData: any) => Promise<void>;
}

export default function AddTripModal({ isOpen, onClose, onAdd }: AddTripModalProps) {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxGroupSize, setMaxGroupSize] = useState(4);
  const [budget, setBudget] = useState<'Budget' | 'Moderate' | 'Luxury'>('Moderate');
  const [description, setDescription] = useState('');
  
  // Tags
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(["Adventure", "Culture"]);

  // Itinerary items
  const [itinerary, setItinerary] = useState<string[]>([
    "Day 1: Arrive, check into accommodations and arrange initial team huddle",
    "Day 2: Morning discovery tour & casual dinner session",
    "Day 3: Adventure activities and checkout transition"
  ]);
  const [newItineraryItem, setNewItineraryItem] = useState('');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter(item => item !== t));
  };

  const handleAddItinerary = () => {
    if (newItineraryItem.trim()) {
      setItinerary([...itinerary, newItineraryItem.trim()]);
      setNewItineraryItem('');
    }
  };

  const handleRemoveItinerary = (idx: number) => {
    setItinerary(itinerary.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destination || !startDate || !endDate) return;

    setSaving(true);
    try {
      await onAdd({
        title,
        destination,
        startDate,
        endDate,
        maxGroupSize,
        budget,
        tags,
        itinerary,
        description
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        // Reset state
        setTitle('');
        setDestination('');
        setStartDate('');
        setEndDate('');
        setMaxGroupSize(4);
        setBudget('Moderate');
        setDescription('');
        setTags(["Adventure", "Culture"]);
        setItinerary([
          "Day 1: Arrive, check into accommodations and arrange initial team huddle",
          "Day 2: Morning discovery tour & casual dinner session",
          "Day 3: Adventure activities and checkout transition"
        ]);
      }, 1000);
    } catch (err) {
      console.error("Failed to add trip", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative border-b border-zinc-100 bg-zinc-50/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                <Calendar className="h-5.5 w-5.5 text-indigo-500" /> Host a New Expedition
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Establish parameters and custom-built day itineraries to match with compatible travel partners.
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

        {/* Content form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-5">
          {/* Outer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Expedition Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Kyoto Cherry Blossom & Tea Ceremony Path"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Destination */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-zinc-400" /> Target Destination
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Kyoto, Japan"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Est. Trip Expenses Tier</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Budget', 'Moderate', 'Luxury'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setBudget(level)}
                    className={`rounded-xl py-2 text-xs font-semibold border transition-all ${budget === level ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Dates */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Max Group size */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-zinc-400" /> Max Companion Size limit
              </label>
              <input
                type="number"
                required
                min={2}
                max={20}
                value={maxGroupSize}
                onChange={(e) => setMaxGroupSize(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Short Callout / Summary</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give a fun overview of the trip vibe to motivate potential companions..."
                className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-800 focus:border-indigo-500/80 focus:outline-none focus:ring-1"
              />
            </div>

            {/* Dynamic Tags */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-indigo-500" /> Tag Categories ({tags.length})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="e.g. Temple Crawl, Vegan, Nightlife"
                  className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-800 focus:outline-none focus:border-indigo-500"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition-colors"
                >
                  Add Tag
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {tags.map(t => (
                  <span
                    key={t}
                    className="flex items-center gap-1 bg-zinc-100 hover:bg-red-50 text-zinc-800 hover:text-red-600 px-3 py-1 rounded-xl text-[11px] font-semibold transition-all cursor-pointer"
                    onClick={() => handleRemoveTag(t)}
                    title="Click to remove"
                  >
                    #{t} <X className="h-2.5 w-2.5 text-zinc-400 hover:text-red-600" />
                  </span>
                ))}
              </div>
            </div>

            {/* Custom Day Itinerary */}
            <div className="md:col-span-2 border-t border-zinc-100 pt-4">
              <label className="block text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
                Custom Daily Schedule / Itinerary Logs ({itinerary.length} Days)
              </label>
              
              <div className="space-y-2 mb-3 max-h-[160px] overflow-y-auto custom-scrollbar bg-zinc-50/50 p-2 border border-zinc-100 rounded-xl">
                {itinerary.map((sched, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-zinc-100">
                    <span className="text-xs text-zinc-700 line-clamp-1">{sched}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItinerary(idx)}
                      className="text-zinc-400 hover:text-red-500 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newItineraryItem}
                  onChange={(e) => setNewItineraryItem(e.target.value)}
                  placeholder="e.g. Day 4: Bullet Train ride to historic temple parks..."
                  className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-800 focus:outline-none focus:border-indigo-500"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddItinerary(); } }}
                />
                <button
                  type="button"
                  onClick={handleAddItinerary}
                  className="rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 text-xs font-bold transition-colors"
                >
                  Add Day
                </button>
              </div>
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
                  <Check className="h-4 w-4 animate-bounce" /> Expedition Published!
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> {saving ? "Creating Expedition..." : "Publish Expedition"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
