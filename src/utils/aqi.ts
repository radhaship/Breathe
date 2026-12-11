import type {AqiStatusKey, HourlyForecastPoint} from '../types/airQuality';

export interface AqiTierMeta {
  key: AqiStatusKey;
  label: 'Good' | 'Moderate' | 'Poor' | 'Severe';
  rangeText: string;
  summary: string;
  accentHex: string;
  chartStrokeHex: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
  barClass: string;
  heroGlowStyle: string;
  precautions: {
    title: string;
    detail: string;
    category: 'outdoor' | 'indoor' | 'mask' | 'sensitive';
  }[];
}

export function getAqiTier(aqi: number): AqiTierMeta {
  if (aqi <= 50) {
    return {
      key: 'good',
      label: 'Good',
      rangeText: '0–50 US AQI',
      summary: 'Clean ambient air with minimal health risk for everyday outdoor activity.',
      accentHex: '#059669',
      chartStrokeHex: '#10B981',
      textClass: 'text-emerald-700',
      surfaceClass: 'bg-emerald-50/90',
      borderClass: 'border-emerald-200',
      barClass: 'bg-emerald-600',
      heroGlowStyle:
        'radial-gradient(circle at 88% 18%, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0) 60%)',
      precautions: [
        {
          title: 'Ideal for outdoor exercise',
          detail: 'Running, cycling, and prolonged outdoor activity carry minimal respiratory strain.',
          category: 'outdoor',
        },
        {
          title: 'Ventilate indoor rooms',
          detail: 'Open windows to circulate fresh outdoor air and clear indoor CO2 buildup.',
          category: 'indoor',
        },
        {
          title: 'No mask required',
          detail: 'Standard daily routines require no particulate filtration outdoors.',
          category: 'mask',
        },
        {
          title: 'Low risk for sensitive groups',
          detail: 'Children, older adults, and people with asthma can stay active comfortably.',
          category: 'sensitive',
        },
      ],
    };
  }

  if (aqi <= 100) {
    return {
      key: 'moderate',
      label: 'Moderate',
      rangeText: '51–100 US AQI',
      summary: 'Acceptable air quality, though unusually sensitive people may notice mild irritation.',
      accentHex: '#B45309',
      chartStrokeHex: '#F59E0B',
      textClass: 'text-amber-700',
      surfaceClass: 'bg-amber-50/90',
      borderClass: 'border-amber-200',
      barClass: 'bg-amber-500',
      heroGlowStyle:
        'radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.14), rgba(255, 255, 255, 0) 60%)',
      precautions: [
        {
          title: 'Pace heavy outdoor workouts',
          detail: 'Keep outdoor sessions comfortable and take breaks if you notice throat irritation.',
          category: 'outdoor',
        },
        {
          title: 'Ventilate during cleaner hours',
          detail: 'Check the 24-hour curve below and open windows when AQI dips to its daily low.',
          category: 'indoor',
        },
        {
          title: 'Optional mask near heavy traffic',
          detail: 'Consider a well-fitted N95/KN95 when commuting along congested roads.',
          category: 'mask',
        },
        {
          title: 'Monitor sensitive symptoms',
          detail: 'People with asthma or heart conditions should keep rescue medication nearby.',
          category: 'sensitive',
        },
      ],
    };
  }

  if (aqi <= 200) {
    return {
      key: 'poor',
      label: 'Poor',
      rangeText: '101–200 US AQI',
      summary: 'Elevated fine particulates can trigger respiratory discomfort and fatigue.',
      accentHex: '#C2410C',
      chartStrokeHex: '#EA580C',
      textClass: 'text-orange-700',
      surfaceClass: 'bg-orange-50/90',
      borderClass: 'border-orange-200',
      barClass: 'bg-orange-600',
      heroGlowStyle:
        'radial-gradient(circle at 88% 18%, rgba(234, 88, 12, 0.14), rgba(255, 255, 255, 0) 60%)',
      precautions: [
        {
          title: 'Move intense workouts indoors',
          detail: 'Avoid prolonged outdoor running or high-exertion sports until levels drop.',
          category: 'outdoor',
        },
        {
          title: 'Keep windows closed & purify air',
          detail: 'Seal gaps around windows and run a HEPA air purifier on medium or high.',
          category: 'indoor',
        },
        {
          title: 'Wear an N95 / FFP2 mask outdoors',
          detail: 'Use a snug-fitting particulate respirator during commutes and errands.',
          category: 'mask',
        },
        {
          title: 'Protect sensitive groups',
          detail: 'Children, seniors, and anyone with respiratory conditions should limit time outside.',
          category: 'sensitive',
        },
      ],
    };
  }

  return {
    key: 'severe',
    label: 'Severe',
    rangeText: '201+ US AQI',
    summary: 'Hazardous pollutant concentration; everyone faces heightened respiratory and cardiac strain.',
    accentHex: '#BE123C',
    chartStrokeHex: '#E11D48',
    textClass: 'text-rose-700',
    surfaceClass: 'bg-rose-50/90',
    borderClass: 'border-rose-200',
    barClass: 'bg-rose-600',
    heroGlowStyle:
      'radial-gradient(circle at 88% 18%, rgba(225, 29, 72, 0.16), rgba(255, 255, 255, 0) 62%)',
    precautions: [
      {
        title: 'Avoid all non-essential outdoor exposure',
        detail: 'Postpone outdoor exercise, walks, and open-air errands until air clears.',
        category: 'outdoor',
      },
      {
        title: 'Run HEPA filtration continuously',
        detail: 'Keep all doors and windows shut; set indoor purifiers to recirculation mode.',
        category: 'indoor',
      },
      {
        title: 'Always wear a sealed N95 / N99 mask',
        detail: 'Cloth or surgical masks do not filter fine PM2.5 particles at severe levels.',
        category: 'mask',
      },
      {
        title: 'High alert for vulnerable individuals',
        detail: 'Keep children, elderly family members, and cardiopulmonary patients indoors.',
        category: 'sensitive',
      },
    ],
  };
}

export function getCigaretteEquivalent(pm25UgM3: number): number {
  if (!Number.isFinite(pm25UgM3) || pm25UgM3 <= 0) return 0;
  return Number((pm25UgM3 / 22).toFixed(1));
}

export function getBestLowerPollutionWindow(forecast: HourlyForecastPoint[]): {
  start: string;
  end: string;
  avgAqi: number;
  avgPm25: number;
} | null {
  if (forecast.length < 2) return null;

  let bestIdx = 0;
  let bestAvg = Infinity;
  let bestPm = 0;
  const span = forecast.length >= 3 ? 3 : 2;

  for (let i = 0; i <= forecast.length - span; i++) {
    let sumAqi = 0;
    let sumPm = 0;
    for (let j = 0; j < span; j++) {
      sumAqi += forecast[i + j].aqi;
      sumPm += forecast[i + j].pm2_5;
    }
    const avg = sumAqi / span;
    if (avg < bestAvg) {
      bestAvg = avg;
      bestPm = sumPm / span;
      bestIdx = i;
    }
  }

  return {
    start: forecast[bestIdx].label,
    end: forecast[Math.min(bestIdx + span - 1, forecast.length - 1)].label,
    avgAqi: Math.round(bestAvg),
    avgPm25: Number(bestPm.toFixed(1)),
  };
}

export function getPollutantStatus(
  key: 'pm2_5' | 'pm10' | 'no2' | 'o3',
  value: number
): AqiStatusKey {
  switch (key) {
    case 'pm2_5':
      if (value <= 15) return 'good';
      if (value <= 35.4) return 'moderate';
      if (value <= 90) return 'poor';
      return 'severe';
    case 'pm10':
      if (value <= 45) return 'good';
      if (value <= 100) return 'moderate';
      if (value <= 250) return 'poor';
      return 'severe';
    case 'no2':
      if (value <= 40) return 'good';
      if (value <= 100) return 'moderate';
      if (value <= 200) return 'poor';
      return 'severe';
    case 'o3':
      if (value <= 60) return 'good';
      if (value <= 100) return 'moderate';
      if (value <= 160) return 'poor';
      return 'severe';
  }
}

export function getStatusLabel(status: AqiStatusKey): 'Good' | 'Moderate' | 'Poor' | 'Severe' {
  switch (status) {
    case 'good':
      return 'Good';
    case 'moderate':
      return 'Moderate';
    case 'poor':
      return 'Poor';
    case 'severe':
      return 'Severe';
  }
}

export function getStatusClasses(status: AqiStatusKey) {
  switch (status) {
    case 'good':
      return {
        text: 'text-emerald-700',
        bar: 'bg-emerald-600',
        tint: 'bg-emerald-50/80',
        border: 'border-emerald-200',
      };
    case 'moderate':
      return {
        text: 'text-amber-700',
        bar: 'bg-amber-500',
        tint: 'bg-amber-50/80',
        border: 'border-amber-200',
      };
    case 'poor':
      return {
        text: 'text-orange-700',
        bar: 'bg-orange-600',
        tint: 'bg-orange-50/80',
        border: 'border-orange-200',
      };
    case 'severe':
      return {
        text: 'text-rose-700',
        bar: 'bg-rose-600',
        tint: 'bg-rose-50/80',
        border: 'border-rose-200',
      };
  }
}

export function formatCoords(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}
