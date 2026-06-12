/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  age: number;
  gender: string;
  verified: boolean;
  budgetPreference: 'Budget' | 'Moderate' | 'Luxury';
  travelStyle: string[];
  languages: string[];
}

export interface Trip {
  id: string;
  title: string;
  description?: string;
  destination: string;
  startDate: string;
  endDate: string;
  groupSize: number;
  maxGroupSize: number;
  budget: string;
  tags: string[];
  hostId: string;
  hostProfile: UserProfile;
  itinerary: string[];
  leavingSoon?: boolean;
}

export interface AIInsights {
  compatibilityScore: number;
  compatibilityExplanation: string;
  aiFeedback: string;
  aiBadges: string[];
}

export interface SearchFilters {
  destination: string;
  budgetPreference: string[];
  travelStyle: string[];
  verifiedOnly: boolean;
  leavingSoonOnly: boolean;
}

export interface ItemizedExpense {
  label: string;
  amountINR: number;
}

export interface PlannedTripRoute {
  type: string;
  name: string;
  duration: string;
  costEstimate: string; // e.g. "₹25,000"
  costCategory: 'Costly' | 'Moderate' | 'Cheaper';
  pros: string[];
  cons: string[];
  totalCostINR: number;
  itemizedCosts: ItemizedExpense[];
}

export interface PlannedTripTransfer {
  type: string;
  name: string;
  costEstimate: string; // e.g. "₹800"
  duration: string;
  details: string;
  suitability: string;
  totalCostINR: number;
  itemizedCosts: ItemizedExpense[];
}

export interface PlannedTripResponse {
  origin: string;
  destination: string;
  summary: string;
  routes: PlannedTripRoute[];
  transfers: PlannedTripTransfer[];
  aiTips: string[];
}

