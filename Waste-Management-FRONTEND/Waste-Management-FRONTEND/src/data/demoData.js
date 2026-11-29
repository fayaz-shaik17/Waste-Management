// High-fidelity SVG Data URLs for before/after visual waste tracking & instant stage demo
export const SAMPLE_FULL_BIN_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260'><rect width='400' height='260' fill='%231e293b'/><rect x='130' y='90' width='140' height='140' rx='12' fill='%23059669'/><path d='M110 80 L290 80 L280 65 L120 65 Z' fill='%23047857'/><rect x='170' y='52' width='60' height='13' rx='4' fill='%23065f46'/><circle cx='160' cy='60' r='18' fill='%23ef4444'/><circle cx='210' cy='55' r='14' fill='%23f59e0b'/><circle cx='240' cy='62' r='16' fill='%233b82f6'/><path d='M140 45 L170 30 L195 50 Z' fill='%2394a3b8'/><text x='200' y='165' font-family='sans-serif' font-size='16' font-weight='bold' fill='white' text-anchor='middle'>IoT SMART BIN</text><text x='200' y='190' font-family='sans-serif' font-size='12' fill='%23fca5a5' text-anchor='middle'>%E2%9A%A0%EF%B8%8F OVERFLOWING 95%</text></svg>";

export const SAMPLE_STREET_WASTE_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260'><rect width='400' height='260' fill='%230f172a'/><rect x='0' y='180' width='400' height='80' fill='%23334155'/><line x1='0' y1='220' x2='400' y2='220' stroke='%23fbbf24' stroke-width='4' stroke-dasharray='16 16'/><path d='M100 185 Q130 110 170 185 Z' fill='%231e293b' stroke='%23475569' stroke-width='3'/><path d='M150 185 Q190 120 230 185 Z' fill='%23334155' stroke='%2364748b' stroke-width='3'/><path d='M210 185 Q245 135 280 185 Z' fill='%231e293b' stroke='%23475569' stroke-width='3'/><rect x='120' y='150' width='40' height='30' rx='4' fill='%23d97706'/><circle cx='250' cy='170' r='10' fill='%2306b6d4'/><text x='200' y='70' font-family='sans-serif' font-size='18' font-weight='bold' fill='%23f8fafc' text-anchor='middle'>STREET WASTE ACCUMULATION</text><text x='200' y='95' font-family='sans-serif' font-size='12' fill='%2394a3b8' text-anchor='middle'>Sector 4 Curbside Pile</text></svg>";

export const SAMPLE_RESOLVED_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260'><rect width='400' height='260' fill='%23064e3b'/><rect x='0' y='180' width='400' height='80' fill='%23065f46'/><rect x='140' y='80' width='120' height='130' rx='10' fill='%2310b981'/><rect x='125' y='70' width='150' height='12' rx='4' fill='%23047857'/><circle cx='200' cy='135' r='24' fill='white'/><path d='M190 135 L197 142 L212 127' stroke='%2310b981' stroke-width='4' fill='none' stroke-linecap='round'/><text x='200' y='45' font-family='sans-serif' font-size='17' font-weight='bold' fill='%23ecfdf5' text-anchor='middle'>CLEARED &amp; VERIFIED</text><text x='200' y='190' font-family='sans-serif' font-size='12' fill='%23a7f3d0' text-anchor='middle'>Sanitation Crew Picked Up</text></svg>";

export const DEMO_BINS = [
  { id: 101, binCode: "BIN-001", location: "MG Road Metro Junction", fillLevel: 92, status: "FULL", latitude: 12.9756, longitude: 77.6066 },
  { id: 102, binCode: "BIN-002", location: "Indiranagar 100ft Road", fillLevel: 84, status: "FULL", latitude: 12.9784, longitude: 77.6408 },
  { id: 103, binCode: "BIN-003", location: "Cubbon Park North Gate", fillLevel: 62, status: "PARTIAL", latitude: 12.9791, longitude: 77.5913 },
  { id: 104, binCode: "BIN-004", location: "Koramangala 4th Block", fillLevel: 35, status: "NORMAL", latitude: 12.9352, longitude: 77.6245 },
  { id: 105, binCode: "BIN-005", location: "Jayanagar Shopping Complex", fillLevel: 88, status: "FULL", latitude: 12.9299, longitude: 77.5838 },
  { id: 106, binCode: "BIN-006", location: "Majestic Bus Terminal", fillLevel: 10, status: "NORMAL", latitude: 12.9767, longitude: 77.5713 },
];

export const DEMO_REPORTS = [
  {
    id: 201,
    citizenName: "Aarav Sharma",
    location: "Sector 4 Market Entrance",
    latitude: 12.9716,
    longitude: 77.5946,
    imageUrl: SAMPLE_FULL_BIN_IMG,
    description: "Smart bin overflowing onto sidewalk after evening rush.",
    priority: 5,
    status: "PENDING",
    assignedWorker: "",
  },
  {
    id: 202,
    citizenName: "Priya Nair",
    location: "Church Street Cross",
    latitude: 12.9752,
    longitude: 77.6044,
    imageUrl: SAMPLE_STREET_WASTE_IMG,
    description: "Unsegregated commercial waste bags piled near lamp post.",
    priority: 4,
    status: "IN_PROGRESS",
    assignedWorker: "Ravi Kumar (Crew #04)",
  },
  {
    id: 203,
    citizenName: "Vikram Patel",
    location: "Ulsoor Lake Promenade",
    latitude: 12.9817,
    longitude: 77.6285,
    imageUrl: SAMPLE_FULL_BIN_IMG,
    description: "Recyclable bin sensor blinking red; cleared by morning shift.",
    priority: 2,
    status: "RESOLVED",
    assignedWorker: "Sanitation Squad B",
  },
];

export const DEMO_COLLECTIONS = [
  { id: 301, binCode: "BIN-006", collectorName: "Ramesh Gowda", collectionDate: "2026-11-28", status: "VERIFIED" },
  { id: 302, binCode: "BIN-004", collectorName: "Suresh Babu", collectionDate: "2026-11-28", status: "COMPLETED" },
  { id: 303, binCode: "BIN-003", collectorName: "Kiran M", collectionDate: "2026-11-27", status: "VERIFIED" },
];

export const DEMO_ROUTES = [
  {
    id: 401,
    routeName: "Zone-1 Central Express",
    startLocation: "Central Municipal Depot",
    endLocation: "East Eco-Processing Plant",
    assignedVehicle: "EV-Truck #KA-01-904",
    status: "IN_TRANSIT",
  },
  {
    id: 402,
    routeName: "South Ward Priority Loop",
    startLocation: "Jayanagar Yard",
    endLocation: "Mandal Recycling Hub",
    assignedVehicle: "Compactor #KA-05-412",
    status: "PLANNED",
  },
];

export function computeLocalOptimizedRoute(bins, routeName = "Dynamic Zone") {
  const priorityBins = [...bins]
    .filter((b) => Number(b.fillLevel) >= 50)
    .sort((a, b) => Number(b.fillLevel) - Number(a.fillLevel));

  const stopsSource = priorityBins.length > 0 ? priorityBins : bins.slice(0, 4);
  const orderedStops = stopsSource.map((b, idx) => ({
    stopNumber: idx + 1,
    binCode: b.binCode,
    location: b.location,
    fillLevel: Number(b.fillLevel) || 0,
    status: b.status,
    latitude: b.latitude,
    longitude: b.longitude,
    estimatedMinutes: (idx + 1) * 7,
  }));

  return {
    routeName,
    strategy: "Fill-Threshold Priority + Nearest Cluster Heuristic",
    orderedStops,
    totalStops: orderedStops.length,
    estimatedDistanceKm: Number((orderedStops.length * 2.4 + 3.1).toFixed(1)),
    estimatedTimeMin: orderedStops.length * 7 + 12,
    fuelSavedPercent: orderedStops.length > 0 ? Math.min(38, 14 + orderedStops.length * 4) : 0,
  };
}

export function normalizeOptimizeResponse(data, bins, routeName) {
  if (!data) return computeLocalOptimizedRoute(bins, routeName);

  // Support various backend shapes (orderedStops array of strings or objects, stops, bins, etc.)
  const rawStops = data.orderedStops || data.stops || data.bins || [];
  if (!Array.isArray(rawStops) || rawStops.length === 0) {
    return computeLocalOptimizedRoute(bins, routeName);
  }

  const orderedStops = rawStops.map((item, idx) => {
    if (typeof item === "string") {
      const matched = bins.find(
        (b) => b.binCode === item || b.location === item
      );
      return {
        stopNumber: idx + 1,
        binCode: matched?.binCode || item,
        location: matched?.location || item,
        fillLevel: matched ? Number(matched.fillLevel) : 85,
        status: matched?.status || "FULL",
        latitude: matched?.latitude,
        longitude: matched?.longitude,
        estimatedMinutes: (idx + 1) * 7,
      };
    }
    const matched = bins.find((b) => b.binCode === item.binCode || b.id === item.id);
    return {
      stopNumber: idx + 1,
      binCode: item.binCode || item.code || matched?.binCode || `STOP-${idx + 1}`,
      location: item.location || item.address || matched?.location || "Smart Bin Stop",
      fillLevel: Number(item.fillLevel ?? matched?.fillLevel ?? 80),
      status: item.status || matched?.status || "FULL",
      latitude: item.latitude ?? matched?.latitude,
      longitude: item.longitude ?? matched?.longitude,
      estimatedMinutes: item.estimatedMinutes || (idx + 1) * 7,
    };
  });

  return {
    routeName: data.routeName || routeName || "Optimized Route",
    strategy: data.strategy || data.algorithm || "Gateway AI Route Optimization",
    orderedStops,
    totalStops: orderedStops.length,
    estimatedDistanceKm: data.estimatedDistanceKm ?? data.totalDistance ?? Number((orderedStops.length * 2.3 + 2.8).toFixed(1)),
    estimatedTimeMin: data.estimatedTimeMin ?? data.estimatedDuration ?? orderedStops.length * 7 + 10,
    fuelSavedPercent: data.fuelSavedPercent ?? 24,
  };
}
