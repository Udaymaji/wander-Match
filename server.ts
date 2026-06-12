import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { UserProfile, Trip, AIInsights } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with custom user-agent telemetry as instructed 
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY && GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initiated successfully on server");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client: ", err);
  }
}

// In-Memory Database Simulation (Mimics MongoDB unstructured flexibility)
let userProfile: UserProfile = {
  id: "user_primary",
  name: "Uday",
  avatar: "🎒",
  bio: "Adventure enthusiast, tech developer, and photography lover from Kolkata. Excited to explore new Indian routes, taste spicy street food specialties, and conquer high treks from Ladakh to Kerala with great fellow companions.",
  age: 23,
  gender: "Male",
  verified: true,
  budgetPreference: "Moderate",
  travelStyle: ["Hiking", "Photography", "Adventure", "Street Food", "Backpacker"],
  languages: ["English", "Hindi", "Bengali"]
};

let trips: Trip[] = [
  {
    id: "trip_1",
    title: "Leh & Markha Valley High Trek",
    destination: "Leh, Ladakh, India",
    startDate: "2026-07-05",
    endDate: "2026-07-18",
    groupSize: 3,
    maxGroupSize: 6,
    budget: "Moderate",
    tags: ["Hiking", "Adventure", "Mountains", "Buddhist Culture", "Solo Friendly"],
    hostId: "host_rigzin",
    hostProfile: {
      id: "host_rigzin",
      name: "Rigzin Dorje",
      avatar: "🏔️",
      bio: "Local alpine climber from Leh bazaar. Certified trek operator with a love for cold stars, butter tea, and raw high-altitude passes.",
      age: 29,
      gender: "Male",
      verified: true,
      budgetPreference: "Moderate",
      travelStyle: ["Hiking", "Adventure", "Photography"],
      languages: ["Hindi", "English", "Ladakhi"]
    },
    itinerary: [
      "Day 1-3: Arrive at Leh. Complete rest for crucial acclimatization. Stroll of old Leh bazaar and Monasteries.",
      "Day 4-6: Drive to Chilling. Trek across Markha river, setting campsite in scenic high valleys under Mt. Kang Yatse.",
      "Day 7-10: Savor hot Ladakhi khambir, cross the high-altitude Kongmaru La pass (5,260m) with majestic Himalayan views.",
      "Day 11-13: Descend via Hemis monastery forest trail, sharing final celebratory camp stew with local barley beers."
    ]
  },
  {
    id: "trip_2",
    title: "Kerala Backwaters & Tea Trails",
    destination: "Munnar & Alleppey, Kerala, India",
    startDate: "2026-11-12",
    endDate: "2026-11-25",
    groupSize: 2,
    maxGroupSize: 4,
    budget: "Luxury",
    tags: ["Hiking", "Nature", "Backwaters", "National Parks", "Leaving Soon"],
    hostId: "host_parvathy",
    hostProfile: {
      id: "host_parvathy",
      name: "Parvathy Nair",
      avatar: "🌴",
      bio: "Traditional spices taster and high-end resort consultant based in Kumarakom. Let me show you hidden lagoons, Kathakali art, and hot fish curry meals!",
      age: 28,
      gender: "Female",
      verified: true,
      budgetPreference: "Luxury",
      travelStyle: ["Hiking", "Street Food", "Photography"],
      languages: ["Malayalam", "English", "Hindi"]
    },
    itinerary: [
      "Day 1-3: Gather in Cochin. Private houseboat boarding at Alleppey, gliding gently across peaceful Vembanad backwaters.",
      "Day 4-8: Travel to Munnar hilltop. High walk through cloud-kissed organic tea gardens and camping in Anakulam forest paths.",
      "Day 9-12: Off-trail wildlife photography at Eravikulam National Park to spot Nilgiri Tahr plus aromatic spice farm dinners.",
      "Day 13-14: Cozy organic Ayurvedic massage therapies, final fireside stories of Kerala folklore and fresh banana-leaf feasts."
    ],
    leavingSoon: true
  },
  {
    id: "trip_3",
    title: "Spiritual Ghats & Street Food Feast",
    destination: "Varanasi, Uttar Pradesh, India",
    startDate: "2026-08-20",
    endDate: "2026-09-01",
    groupSize: 5,
    maxGroupSize: 10,
    budget: "Budget",
    tags: ["Culture", "Street Food", "Spiritual", "Chill", "Backpacker"],
    hostId: "host_amit",
    hostProfile: {
      id: "host_amit",
      name: "Amit Sharma",
      avatar: "📿",
      bio: "Banarasi silk weaver expert and food guide. Let's capture sunrise wooden boat rides, taste cooling sancha lassi, and discover hidden spiritual temples.",
      age: 26,
      gender: "Male",
      verified: false,
      budgetPreference: "Budget",
      travelStyle: ["Street Food", "Culture", "Backpacker"],
      languages: ["Hindi", "English"]
    },
    itinerary: [
      "Day 1-3: Settle down in traditional narrow alley hostels near Assi Ghat. Join morning yoga, watch dynamic subah-e-banaras.",
      "Day 4-6: Guided street food marathon sampling rich kachori sabzi, tamatar chaat, sweet malaiyyo, and cooling lassi.",
      "Day 7-9: Witness evening Ganga Aarti from private deck boat, learn authentic weaving techniques in old city hubs.",
      "Day 10-12: Day trip to Sarnath deer park ruins, share farewell rooftop session overlooks Ganges river."
    ]
  },
  {
    id: "trip_4",
    title: "Goa Sunset Beach Yoga & Chill",
    destination: "Anjuna & Palolem, Goa, India",
    startDate: "2026-12-10",
    endDate: "2026-12-22",
    groupSize: 4,
    maxGroupSize: 8,
    budget: "Moderate",
    tags: ["Yoga", "Beach", "Snorkeling", "Castle Crawl", "Winter Season"],
    hostId: "host_ria",
    hostProfile: {
      id: "host_ria",
      name: "Ria D'Souza",
      avatar: "🏖️",
      bio: "Yoga therapist and beach shack co-owner. High energy ocean companion who loves live acoustic music, local fish recheado, and dolphin tracking.",
      age: 27,
      gender: "Female",
      verified: true,
      budgetPreference: "Moderate",
      travelStyle: ["Beach", "Adventure", "Chill"],
      languages: ["Konkani", "English", "Hindi", "Portuguese"]
    },
    itinerary: [
      "Day 1-3: Arrive at Palolem. Sunset beachside hatha yoga circles, local organic smoothie bar crawl and campfire songs.",
      "Day 4-6: Scooter trip to atmospheric Cabo de Rama fort. Explore quiet pebble beaches and snorkel emerald waters.",
      "Day 7-9: Board old Konkan spice plantation fields, tasting traditional cashew feni and farm-to-table lunch bites.",
      "Day 10-12: Live music jamming under palm starlight, sandcastles making, and exploring quiet backwater kayaking paths."
    ]
  },
  {
    id: "trip_5",
    title: "Royal Palaces & Thar Desert Safari",
    destination: "Jaipur & Jaisalmer, Rajasthan, India",
    startDate: "2026-10-02",
    endDate: "2026-10-12",
    groupSize: 2,
    maxGroupSize: 6,
    budget: "Moderate",
    tags: ["Desert Camp", "Adventure", "Stargazing", "Culture", "Local Markets"],
    hostId: "host_ranveer",
    hostProfile: {
      id: "host_ranveer",
      name: "Ranveer Singh",
      avatar: "🏰",
      bio: "Jaipur history archivist and camel trekking expert. Passionate about hand-block prints, local folk music, and spicy Lal Maas culinary traditions.",
      age: 33,
      gender: "Male",
      verified: true,
      budgetPreference: "Moderate",
      travelStyle: ["Culture", "History", "Adventure"],
      languages: ["Rajasthani", "Hindi", "English"]
    },
    itinerary: [
      "Day 1-2: Navigate busy Jaipur pink city bazaars. Visit majestic Amber Fort and photograph Hawa Mahal facades.",
      "Day 3-5: Sleeper train to Jaisalmer golden fort. Explore intricate havelis and learn Rajasthani woodblock printing.",
      "Day 6-8: Board camel trek to Thar desert sand dunes. Settle into desert tents with traditional folk song fire dances and pure stargazing.",
      "Day 9-10: Sunrise dune photography, jeep ride over haunted Kuldhara ruins, return crawl to Jaipur."
    ]
  }
];

// Profile Endpoints
app.get("/api/profile", (req, res) => {
  res.json(userProfile);
});

app.post("/api/profile", (req, res) => {
  try {
    const updated = req.body;
    userProfile = {
      ...userProfile,
      name: updated.name || userProfile.name,
      avatar: updated.avatar || userProfile.avatar,
      bio: updated.bio || userProfile.bio,
      age: Number(updated.age) || userProfile.age,
      gender: updated.gender || userProfile.gender,
      budgetPreference: updated.budgetPreference || userProfile.budgetPreference,
      travelStyle: Array.isArray(updated.travelStyle) ? updated.travelStyle : userProfile.travelStyle,
      languages: Array.isArray(updated.languages) ? updated.languages : userProfile.languages
    };
    res.json({ success: true, profile: userProfile });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Trips List and Filters
app.get("/api/trips", (req, res) => {
  res.json(trips);
});

// Add a Trip
app.post("/api/trips", (req, res) => {
  try {
    const { title, destination, startDate, endDate, maxGroupSize, budget, tags, itinerary, description } = req.body;
    
    if (!title || !destination || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const newTrip: Trip = {
      id: `trip_${Date.now()}`,
      title,
      description: description || "Join me for this incredible customized dynamic itinerary!",
      destination,
      startDate,
      endDate,
      groupSize: 1, // Start with host
      maxGroupSize: Number(maxGroupSize) || 4,
      budget: budget || "Moderate",
      tags: Array.isArray(tags) ? tags : ["Wandermatch"],
      hostId: userProfile.id,
      hostProfile: { ...userProfile },
      itinerary: Array.isArray(itinerary) ? itinerary : ["Day 1: Arrive, check in, meet team", "Day 2: Exploration time", "Day 3: Return journey"]
    };

    trips.unshift(newTrip);
    res.json({ success: true, trip: newTrip });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Join a Trip
app.post("/api/trips/:id/join", (req, res) => {
  const { id } = req.params;
  const trip = trips.find(t => t.id === id);
  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }
  if (trip.groupSize >= trip.maxGroupSize) {
    return res.status(400).json({ success: false, message: "Trip is already filled to absolute capacity!" });
  }
  trip.groupSize += 1;
  res.json({ success: true, trip });
});

// Leave a Trip
app.post("/api/trips/:id/leave", (req, res) => {
  const { id } = req.params;
  const trip = trips.find(t => t.id === id);
  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }
  if (trip.groupSize <= 1) {
    return res.status(400).json({ success: false, message: "Cannot reduce group size below 1 (host remains)." });
  }
  trip.groupSize -= 1;
  res.json({ success: true, trip });
});

// Gemini AI Companion Compatibility Score Match-making
app.post("/api/ai/match", async (req, res) => {
  const { tripId } = req.body;
  const trip = trips.find(t => t.id === tripId);
  
  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }

  // Fallback Matching Algorithm in case user hasn't added GEMINI_API_KEY
  const fallbackMatch = () => {
    // Basic structural match
    let score = 50;
    
    // Budget alignment
    if (userProfile.budgetPreference.toLowerCase() === trip.budget.toLowerCase()) {
      score += 20;
    } else if (
      (userProfile.budgetPreference === "Budget" && trip.budget === "Luxury") ||
      (userProfile.budgetPreference === "Luxury" && trip.budget === "Budget")
    ) {
      score -= 20;
    } else {
      score += 5; // Moderate overlap
    }

    // Shared style tags
    let overlapCount = 0;
    const styleLower = userProfile.travelStyle.map(s => s.toLowerCase());
    const tripLower = trip.tags.map(t => t.toLowerCase());
    
    styleLower.forEach(style => {
      if (tripLower.some(t => t.includes(style) || style.includes(t))) {
        overlapCount++;
      }
    });

    score += Math.min(overlapCount * 8, 30);
    
    // Cap score at 98 and floor at 40
    score = Math.max(40, Math.min(score, 98));

    // Construct a beautiful explanation based on characteristics
    let explanation = `Match generated using localized structural parameters. You share ${overlapCount} core interest styles with Host ${trip.hostProfile.name} in ${trip.destination}.`;
    if (userProfile.budgetPreference !== trip.budget) {
      explanation += ` Note that your budget style is ${userProfile.budgetPreference} while this trip is structured as a ${trip.budget} budget.`;
    } else {
      explanation += ` Your budget preferences align perfectly on ${trip.budget}!`;
    }

    let feedback = `1. Talk with ${trip.hostProfile.name} in advance to review standard daily expenses.\n2. Leverage your shared interest in travel logs to capture beautiful memories.\n3. Verify destination itineraries prior to booking transportation.`;
    let badges = ["Structural Match", overlapCount > 1 ? "Shared Style" : "New Vibe"];

    return {
      compatibilityScore: score,
      compatibilityExplanation: explanation,
      aiFeedback: feedback,
      aiBadges: badges,
      isFallback: true
    };
  };

  if (!ai) {
    console.log("No Gemini SDK client. Serving optimized smart analytical matchmaking.");
    return res.json(fallbackMatch());
  }

  try {
    const prompt = `Analyze compatibility between travel companion ${userProfile.name} (the main user) and a trip planned by ${trip.hostProfile.name} to ${trip.destination}.

Primary User Profile (${userProfile.name}):
- Age/Gender: ${userProfile.age}, ${userProfile.gender}
- Bio: "${userProfile.bio}"
- Budget Preference: ${userProfile.budgetPreference}
- Preferred Travel Styles: ${userProfile.travelStyle.join(", ")}
- Languages spoken: ${userProfile.languages.join(", ")}

Target Trip Details:
- Title: "${trip.title}"
- Destination: "${trip.destination}"
- Planned Budget level: ${trip.budget}
- Host Hostname: ${trip.hostProfile.name}
- Host bio: "${trip.hostProfile.bio}"
- Host Travel styles: ${trip.hostProfile.travelStyle.join(", ")}
- Trip Itinerary tags: ${trip.tags.join(", ")}

Generate a premium, smart compatibility report. Write a balanced analysis. If there's a budget mismatch or travel style differences, explain how they can compromise.
Make sure the feedback comprises 3 actionable numbered tips.
Produce a strict JSON response containing:
1. compatibilityScore (integer between 0 and 100)
2. compatibilityExplanation (one concise, beautiful, readable paragraph summarizing the compatibility, keeping it very realistic)
3. aiFeedback (a numbered bulleted list of 3 actionable items)
4. aiBadges (array of 2 to 3 concise, fun, travel labels as badges, e.g., ["Street Foodies", "Alpine Duet", "Budget Hackers"])`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            compatibilityScore: { 
              type: Type.INTEGER,
              description: "The safety, chemistry, and itinerary matching score from 0 to 100"
            },
            compatibilityExplanation: { 
              type: Type.STRING,
              description: "A comprehensive and beautifully written synthesis of the trip chemistry" 
            },
            aiFeedback: { 
              type: Type.STRING,
              description: "Actionable concrete advice, presented as a numbered list" 
            },
            aiBadges: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "2 or 3 micro labels representing their shared style" 
            }
          },
          required: ["compatibilityScore", "compatibilityExplanation", "aiFeedback", "aiBadges"]
        }
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      res.json(parsed);
    } else {
      throw new Error("No response text received from Gemini server API");
    }
  } catch (error: any) {
    console.error("Gemini Matchmaking Endpoint error:", error);
    res.json(fallbackMatch());
  }
});

// Gemini AI Route/Trip Planner Endpoint
app.post("/api/ai/plan-trip", async (req, res) => {
  const { origin, destination, preferences } = req.body;
  if (!origin || !destination) {
    return res.status(400).json({ success: false, message: "Origin and Destination are required" });
  }

  const fallbackPlan = () => {
    return {
      origin,
      destination,
      summary: `Localized travel plan synthesized for a journey from ${origin} to ${destination}. Calculated routes, fares, and step-by-step connections are estimated in Indian Rupees (INR, ₹). Multi-modal timetables fluctuate by vendor, season, and advanced reservation windows.`,
      routes: [
        {
          type: "Flight",
          name: `Direct/Economy Flight from ${origin} to ${destination}`,
          duration: "4h 30m - 12h 15m (Est.)",
          costEstimate: "₹25,000 - ₹45,000",
          costCategory: "Costly",
          pros: ["Quickest total duration", "Direct terminal-to-terminal transport", "Standard baggage check options"],
          cons: ["Higher carbon emissions", "Susceptible to airport check-in/security delays", "Extra fees for premium seats"],
          totalCostINR: 32500,
          itemizedCosts: [
            { label: "Base Plane Ticket Fare", amountINR: 26500 },
            { label: "Fuel Surcharge & Air Security Fee", amountINR: 3800 },
            { label: "Airport Development Fee & GST", amountINR: 2200 },
            { label: "Check-in Baggage Allowance Fee", amountINR: 2000 }
          ]
        },
        {
          type: "Train",
          name: "Intercity Express / High-Speed Rail Connection",
          duration: "7h 45m - 14h 30m",
          costEstimate: "₹1,800 - ₹4,500",
          costCategory: "Moderate",
          pros: ["Extremely scenic views of regional landscapes", "Spacious cabins with charging outlets and Wi-Fi", "Arrive directly in downtown terminals"],
          cons: ["Takes longer than direct flights", "May require 1-2 railway station transfers", "Fewer schedule options per day"],
          totalCostINR: 3200,
          itemizedCosts: [
            { label: "Express Train Berth (2AC Class)", amountINR: 2400 },
            { label: "Superfast Surcharge & Reservation Fees", amountINR: 350 },
            { label: "IRCTC On-board Meals & Catering", amountINR: 450 }
          ]
        },
        {
          type: "Bus",
          name: "Cross-region Express Coach / AC Bus",
          duration: "12h - 22h",
          costEstimate: "₹950 - ₹2,200",
          costCategory: "Cheaper",
          pros: ["Extremely wallet-friendly", "Overnight option saves on a hotel stay", "Flexible booking policies"],
          cons: ["Very long journey with frequent layovers", "Cooped up space with limited legroom", "Potential highway traffic delays"],
          totalCostINR: 1450,
          itemizedCosts: [
            { label: "AC Sleeper Seat Ticket", amountINR: 1100 },
            { label: "Highway Tolls & State Border Transit Fees", amountINR: 250 },
            { label: "Online booking & convenience charge", amountINR: 100 }
          ]
        }
      ],
      transfers: [
        {
          type: "Subway / Airport Train",
          name: "City Rapid Express Metro Line",
          costEstimate: "₹80 - ₹180",
          duration: "35m - 50m",
          details: `Upon arriving at key target terminal of ${destination}, descend to Level -1. Purchase a standard token or smart card using cash/UPI at the automated vending counter. The train connects you directly to central hub stations.`,
          suitability: "Best for budget",
          totalCostINR: 120,
          itemizedCosts: [
            { label: "One-way Transit Smart Token", amountINR: 80 },
            { label: "Terminal connection surcharge", amountINR: 40 }
          ]
        },
        {
          type: "Limousine Express Bus",
          name: "Direct Hub Shuttle Coach",
          costEstimate: "₹250 - ₹500",
          duration: "45m - 1h 10m",
          details: `Proceed to Arrival Coach Bay Gate 6 outside the vestibule. Buy tickets using any payment app, card, or cash at the ticket machine. Staff will stow luggage in structural holds.`,
          suitability: "Best for convenience",
          totalCostINR: 350,
          itemizedCosts: [
            { label: "Shuttle Seat Voucher", amountINR: 280 },
            { label: "Dual luggage excess handling fee", amountINR: 70 }
          ]
        },
        {
          type: "Taxi / Ride-Share App",
          name: "Metered Local Cab / Uber / Ola",
          costEstimate: "₹650 - ₹1,400",
          duration: "25m - 40m",
          details: "Go to designated Ride-Share zones on Level 1. Always verify the vehicle plate in the app. Ensure metered local cabs activate standard meters or confirm the fixed rate prior to departure.",
          suitability: "Best for group",
          totalCostINR: 950,
          itemizedCosts: [
            { label: "Base Taxi Meter Distance Fare", amountINR: 800 },
            { label: "Airport Parking & Tollway Surcharges", amountINR: 150 }
          ]
        }
      ],
      aiTips: [
        `Reserve flights departing to or from ${destination} at least 4-6 weeks early to bag standard tariff rates before dynamic price surges.`,
        `Always have cash/UPI handy in India and alternative tourist hubs, as local metro token counters and minor street kiosks may not accept credit cards.`,
        "Utilize high-speed express metro systems instead of peak-hour taxis. Doing so will cut your transit time in half and save over ₹1,000 per trip.",
        "Secure digital copies of transport passes on your smartphone for effortless, contactless scanning at automated station gates."
      ]
    };
  };

  if (!ai) {
    console.log("No Gemini API client initialized. Serving optimized localized fallback travel routes planning in INR.");
    return res.json({ success: true, plan: fallbackPlan() });
  }

  try {
    const prompt = `You are a world-class travel planner agent.
Plan an extremely easy-to-use, multi-modal trip from Origin to Destination.
Origin: "${origin}"
Destination: "${destination}"
Preference notes: "${preferences || "None specified"}"

Details to compile:
1. Provide accurate estimated prices and itemized breakdowns. EVERY single price, fare estimate, total, and itemized cost MUST be specified strictly in Indian Rupees (INR) using "₹" symbols. Simulate realistic pricing structures (e.g. ₹15,000 for flights, ₹2,000 for trains, ₹900 for cabs) to ensure the trip routes are exceptionally clear and helpful.
2. Provide Multi-modal options (Flights, Trains, regional Coaches/Buses, Driving/Uber). Categorize each as "Costly", "Moderate" or "Cheaper".
3. Post-arrival transfer detail: Specify exactly how to get from the arrival hub (destination's airport/railway station) to the central downtown area, including express airport metros, shuttles, and local taxis, detailing estimated durations, exact ticket booking, local app recommendations (like Ola, Uber, etc.), and step-by-step directions.
4. Actionable local travel tips.

Ensure EVERY currency field is in INR (₹). Create precise itemized cost entries (e.g. base fare, GST, baggage fee, terminal charges). Return a structured JSON response matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            origin: { type: Type.STRING },
            destination: { type: Type.STRING },
            summary: { type: Type.STRING, description: "A high-level summary paragraph of travel options, physical distance, and speeds in INR terms." },
            routes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "e.g. Flight, Train, Bus, Driving" },
                  name: { type: Type.STRING, description: "e.g. Direct Air India, Howrah Express Train, Volvo Multiaxle Bus" },
                  duration: { type: Type.STRING },
                  costEstimate: { type: Type.STRING, description: "Must use INR ₹ prefix, e.g. ₹18,000 - ₹32,000" },
                  costCategory: { type: Type.STRING, description: "Must be exactly Costly, Moderate, or Cheaper" },
                  pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                  cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  totalCostINR: { type: Type.INTEGER, description: "Sum total estimated cost in INR as a clean single number" },
                  itemizedCosts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING, description: "e.g. Base Ticket Price, Tolls, Meal surcharge, Tax & GST" },
                        amountINR: { type: Type.INTEGER, description: "Item cost in INR" }
                      },
                      required: ["label", "amountINR"]
                    }
                  }
                },
                required: ["type", "name", "duration", "costEstimate", "costCategory", "pros", "cons", "totalCostINR", "itemizedCosts"]
              }
            },
            transfers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  name: { type: Type.STRING, description: "e.g. Airport Metro Express, local metered taxi, pre-paid auto" },
                  costEstimate: { type: Type.STRING, description: "Must use INR ₹ prefix, e.g. ₹95 - ₹150 or ₹800" },
                  duration: { type: Type.STRING },
                  details: { type: Type.STRING, description: "Step-by-step detail on terminal boarding, fare card machine purchasing, and ride tips." },
                  suitability: { type: Type.STRING, description: "e.g. Best for budget, Best for convenience, Best for baggage" },
                  totalCostINR: { type: Type.INTEGER, description: "Total transfer cost in INR as a number" },
                  itemizedCosts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING, description: "e.g. Ticket Token, Platform Toll, Excess Luggage Weight Charge" },
                        amountINR: { type: Type.INTEGER, description: "Cost in INR" }
                      },
                      required: ["label", "amountINR"]
                    }
                  }
                },
                required: ["type", "name", "costEstimate", "duration", "details", "suitability", "totalCostINR", "itemizedCosts"]
              }
            },
            aiTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 4 actionable, specific travel or saving tips in Indian Rupees"
            }
          },
          required: ["origin", "destination", "summary", "routes", "transfers", "aiTips"]
        }
      }
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      res.json({ success: true, plan: parsed });
    } else {
      throw new Error("No text response returned from Gemini API");
    }
  } catch (error: any) {
    console.error("Gemini Trip Planner Endpoint error:", error);
    res.json({ success: true, plan: fallbackPlan() });
  }
});

// Vite Middleware & Routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started running on absolute path http://0.0.0.0:${PORT}`);
  });
}

startServer();
