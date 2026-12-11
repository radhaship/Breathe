import type {AqiStatusKey} from '../types/airQuality';

export type Language = 'en' | 'hi';

export interface AppStrings {
  brandName: string;
  nav: {
    overview: string;
    forecast: string;
    stations: string;
    health: string;
    widget: string;
  };
  hero: {
    title: string;
    subtitle: string;
    updated: string;
    refresh: string;
    syncing: string;
    lowest24h: string;
    peak24h: string;
    at: string;
    openMeteoPrimary: string;
    waqiStationLive: string;
  };
  statusLabels: Record<AqiStatusKey, string>;
  statusSummaries: Record<AqiStatusKey, string>;
  highAqiAlert: {
    over200Title: string;
    over200Body: string;
    over300Title: string;
    over300Body: string;
    thresholdLabel: string;
  };
  search: {
    placeholder: string;
    useGps: string;
    locating: string;
    saveCity: string;
    saved: string;
    pinnedLabel: string;
    noResults: string;
  };
  pollutants: {
    heading: string;
    subheading: string;
    whoRef: string;
    descriptions: Record<'pm2_5' | 'pm10' | 'no2' | 'o3', string>;
    names: Record<'pm2_5' | 'pm10' | 'no2' | 'o3', string>;
  };
  comparative: {
    heading: string;
    subheading: string;
    toggleHint: string;
    liveNow: string;
  };
  pinnedComparison: {
    heading: string;
    subheading: string;
    switchCity: string;
    unpin: string;
    cigaretteEqUnit: string;
  };
  cigaretteMetric: {
    title: string;
    perDayUnit: string;
    note: string;
    lowNote: string;
  };
  bestHours: {
    title: string;
    subtitle: string;
    avgLabel: string;
    windowTip: string;
  };
  precautions: {
    heading: string;
    subtitlePrefix: string;
    scaleHeading: string;
    scaleSubtitle: string;
    currentMarker: string;
    itemsByTier: Record<
      AqiStatusKey,
      {
        title: string;
        detail: string;
        category: 'outdoor' | 'indoor' | 'mask' | 'sensitive';
      }[]
    >;
    scaleGuidance: Record<AqiStatusKey, string>;
  };
  activities: {
    heading: string;
    running: string;
    children: string;
    commute: string;
    ventilation: string;
    verdicts: Record<AqiStatusKey, string>;
    notes: Record<
      'running' | 'children' | 'commute' | 'ventilation',
      Record<AqiStatusKey, string>
    >;
  };
  stationMap: {
    heading: string;
    subheading: string;
    centerPin: string;
    tapHint: string;
    noStations: string;
  };
  shareCard: {
    buttonLabel: string;
    modalTitle: string;
    downloadPng: string;
    shareNative: string;
    copySummary: string;
    copied: string;
    exporting: string;
    sourcePrefix: string;
  };
  tabs: {
    pollutants: string;
    trends: string;
    pinned: string;
    chart: string;
    table: string;
    guidance: string;
    benchmarks: string;
    stationInfo: string;
    nearbyStations: string;
  };
  footerText: string;
}

export const STRINGS: Record<Language, AppStrings> = {
  en: {
    brandName: 'Breathe',
    nav: {
      overview: 'Overview',
      forecast: 'Forecast',
      stations: 'Stations',
      health: 'Health',
      widget: 'Widget',
    },
    hero: {
      title: 'Live Air Quality Monitor',
      subtitle:
        'Open-Meteo worldwide model & 24-hour forecast paired with live WAQI ground monitoring stations.',
      updated: 'Updated',
      refresh: 'Refresh Reading',
      syncing: 'Syncing...',
      lowest24h: '24h Lowest',
      peak24h: '24h Peak',
      at: 'at',
      openMeteoPrimary: 'Open-Meteo Primary',
      waqiStationLive: 'WAQI Station Live',
    },
    statusLabels: {
      good: 'Good',
      moderate: 'Moderate',
      poor: 'Poor',
      severe: 'Severe',
    },
    statusSummaries: {
      good: 'Clean ambient air with minimal health risk for everyday outdoor activity.',
      moderate: 'Acceptable air quality, though unusually sensitive people may notice mild irritation.',
      poor: 'Elevated fine particulates can trigger respiratory discomfort and fatigue.',
      severe: 'Hazardous pollutant concentration; everyone faces heightened respiratory and cardiac strain.',
    },
    highAqiAlert: {
      over200Title: 'Severe Air Quality Warning (AQI > 200)',
      over200Body:
        'Air quality has crossed 200 US AQI. Avoid prolonged outdoor exertion, keep windows sealed, run indoor air purification, and wear a fitted N95/FFP2 respirator outdoors.',
      over300Title: 'Emergency Hazardous Air Alert (AQI ≥ 300)',
      over300Body:
        'Hazardous air levels detected (300+ US AQI). Stay indoors with closed windows and HEPA filtration, avoid outdoor physical activity, and use a sealed N95/N99 mask if stepping out is unavoidable.',
      thresholdLabel: 'Health Alert',
    },
    search: {
      placeholder: 'Search any city worldwide (e.g., Delhi, Beijing, London, Tokyo)...',
      useGps: 'Use GPS',
      locating: 'Locating...',
      saveCity: 'Pin City',
      saved: 'Pinned',
      pinnedLabel: 'Quick-pin favorites:',
      noResults: 'No cities found for',
    },
    pollutants: {
      heading: 'Pollutant Breakdown',
      subheading: 'Surface concentrations in micrograms per cubic meter (µg/m³)',
      whoRef: 'WHO 24h ref',
      descriptions: {
        pm2_5: 'Inhalable fine particles ≤ 2.5 µm that penetrate deep into lung tissue.',
        pm10: 'Dust, pollen, and suspended coarse particles ≤ 10 µm in diameter.',
        no2: 'Traffic and combustion gas associated with airway inflammation.',
        o3: 'Photochemical oxidant formed when sunlight reacts with emissions.',
      },
      names: {
        pm2_5: 'Fine Particulate Matter',
        pm10: 'Coarse Particulate Matter',
        no2: 'Nitrogen Dioxide',
        o3: 'Ground-Level Ozone',
      },
    },
    comparative: {
      heading: 'Global Multi-City AQI Trends (24h)',
      subheading: 'Simultaneous 24-hour Open-Meteo AQI trajectory for Delhi, Beijing, London, and New York',
      toggleHint: 'Click a city to highlight or inspect hourly comparison',
      liveNow: 'Now',
    },
    pinnedComparison: {
      heading: 'Pinned Locations Side-by-Side',
      subheading: 'Live comparative readings across your saved favorite cities',
      switchCity: 'Open',
      unpin: 'Remove',
      cigaretteEqUnit: 'cig/day eq.',
    },
    cigaretteMetric: {
      title: 'Daily PM2.5 Cigarette Equivalent',
      perDayUnit: 'cigarettes / day',
      note: 'Estimated 24h inhalation load using Berkeley Earth equivalence (~22 µg/m³ PM2.5 ≈ 1 cigarette/day).',
      lowNote: 'Minimal particulate inhalation load equivalent to clean ambient air.',
    },
    bestHours: {
      title: 'Best Lower-Pollution Hours',
      subtitle: 'Cleanest consecutive outdoor window in the next 24 hours',
      avgLabel: 'Avg',
      windowTip: 'Ideal time for outdoor walks, errands, or natural indoor ventilation.',
    },
    precautions: {
      heading: 'Health Precautions',
      subtitlePrefix: 'Practical daily guidance based on live air quality in',
      scaleHeading: 'AQI Scale Reference',
      scaleSubtitle: 'US EPA Air Quality Index thresholds used across all readings.',
      currentMarker: 'Current',
      itemsByTier: {
        good: [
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
        moderate: [
          {
            title: 'Pace heavy outdoor workouts',
            detail: 'Keep outdoor sessions comfortable and take breaks if you notice throat irritation.',
            category: 'outdoor',
          },
          {
            title: 'Ventilate during cleaner hours',
            detail: 'Open windows during the lower-pollution window shown in the 24-hour forecast.',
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
        poor: [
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
        severe: [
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
      },
      scaleGuidance: {
        good: 'Safe for all outdoor activities and natural ventilation.',
        moderate: 'Sensitive individuals should pace prolonged outdoor exertion.',
        poor: 'Limit outdoor exercise; wear an N95 mask near heavy traffic.',
        severe: 'Stay indoors with HEPA filtration and wear a sealed respirator outside.',
      },
    },
    activities: {
      heading: 'Activity Readiness',
      running: 'Outdoor Running & Cycling',
      children: 'Children & School Play',
      commute: 'Daily Walking & Commute',
      ventilation: 'Home Window Ventilation',
      verdicts: {
        good: 'Recommended',
        moderate: 'Use Caution',
        poor: 'Limit Exposure',
        severe: 'Avoid Outdoors',
      },
      notes: {
        running: {
          good: 'Full endurance training outdoors is safe.',
          moderate: 'Keep pace moderate and avoid busy roadways.',
          poor: 'Switch high-intensity cardio indoors with filtered air.',
          severe: 'Move all exercise indoors; skip outdoor endurance sessions.',
        },
        children: {
          good: 'Unrestricted outdoor recess and sports.',
          moderate: 'Monitor children with asthma during active play.',
          poor: 'Shorten outdoor recess and avoid strenuous field drills.',
          severe: 'Keep children indoors in ventilated or purified rooms.',
        },
        commute: {
          good: 'Comfortable conditions with no mask needed.',
          moderate: 'Optional particulate mask along heavy traffic corridors.',
          poor: 'Wear a fitted N95/FFP2 respirator during outdoor travel.',
          severe: 'Minimize trips outside; wear a sealed N95/N99 mask if essential.',
        },
        ventilation: {
          good: 'Open windows freely for cross-ventilation.',
          moderate: 'Ventilate briefly during the lowest-AQI forecast hours.',
          poor: 'Keep windows closed and run HEPA air purification.',
          severe: 'Seal windows tightly and operate air purifiers continuously.',
        },
      },
    },
    stationMap: {
      heading: 'Interactive Station Map',
      subheading: 'OpenStreetMap view centered on your selected city. Hover or tap any AQI marker to inspect its live station telemetry.',
      centerPin: 'Selected Location',
      tapHint: 'Click a marker to load station telemetry',
      noStations: 'No WAQI ground sensors nearby; showing Open-Meteo regional marker.',
    },
    shareCard: {
      buttonLabel: 'Share Card',
      modalTitle: 'Share Air Quality Snapshot',
      downloadPng: 'Download PNG',
      shareNative: 'Share',
      copySummary: 'Copy Summary',
      copied: 'Copied',
      exporting: 'Exporting...',
      sourcePrefix: 'Source',
    },
    tabs: {
      pollutants: 'Pollutants',
      trends: 'Global Trends',
      pinned: 'Pinned Cities',
      chart: 'Forecast Curve',
      table: '24h Data Table',
      guidance: 'Guidance & Activities',
      benchmarks: 'WHO & AQI Scale',
      stationInfo: 'Station Telemetry',
      nearbyStations: 'Nearby Stations',
    },
    footerText: 'Breathe · Open-Meteo Worldwide Model & WAQI Ground Monitoring Stations',
  },
  hi: {
    brandName: 'Breathe',
    nav: {
      overview: 'मुख्य पृष्ठ',
      forecast: 'पूर्वानुमान',
      stations: 'स्टेशन',
      health: 'स्वास्थ्य',
      widget: 'विजेट',
    },
    hero: {
      title: 'लाइव वायु गुणवत्ता मॉनिटर',
      subtitle:
        'Open-Meteo वैश्विक मॉडल और 24-घंटे के पूर्वानुमान के साथ लाइव WAQI ग्राउंड मॉनिटरिंग स्टेशन।',
      updated: 'अपडेट',
      refresh: 'रीडिंग ताज़ा करें',
      syncing: 'सिंक हो रहा है...',
      lowest24h: '24 घंटे न्यूनतम',
      peak24h: '24 घंटे अधिकतम',
      at: 'समय',
      openMeteoPrimary: 'Open-Meteo मुख्य',
      waqiStationLive: 'WAQI स्टेशन लाइव',
    },
    statusLabels: {
      good: 'अच्छा',
      moderate: 'मध्यम',
      poor: 'खराब',
      severe: 'गंभीर',
    },
    statusSummaries: {
      good: 'स्वच्छ हवा; रोज़मर्रा की बाहरी गतिविधियों के लिए स्वास्थ्य जोखिम बहुत कम है।',
      moderate: 'स्वीकार्य वायु गुणवत्ता, हालांकि संवेदनशील लोगों को हल्की असहजता हो सकती है।',
      poor: 'सूक्ष्म कणों का बढ़ा स्तर सांस लेने में तकलीफ और थकान पैदा कर सकता है।',
      severe: 'हानिकारक प्रदूषण स्तर; सभी लोगों को सांस और हृदय संबंधी दबाव का अधिक जोखिम है।',
    },
    highAqiAlert: {
      over200Title: 'गंभीर वायु गुणवत्ता चेतावनी (AQI > 200)',
      over200Body:
        'वायु गुणवत्ता 200 US AQI से ऊपर है। बाहर भारी व्यायाम से बचें, खिड़कियां बंद रखें, घर के अंदर एयर प्यूरीफायर चलाएं और बाहर जाने पर N95/FFP2 मास्क पहनें।',
      over300Title: 'आपातकालीन खतरनाक वायु चेतावनी (AQI ≥ 300)',
      over300Body:
        'हवा का स्तर बेहद खतरनाक (300+ US AQI) है। खिड़कियां बंद करके HEPA प्यूरीफायर के साथ अंदर रहें, बाहर की गतिविधियां रोकें और अति आवश्यक होने पर ही सील्ड N95/N99 मास्क पहनें।',
      thresholdLabel: 'स्वास्थ्य चेतावनी',
    },
    search: {
      placeholder: 'दुनिया का कोई भी शहर खोजें (जैसे Delhi, Beijing, London, Tokyo)...',
      useGps: 'GPS उपयोग करें',
      locating: 'खोज रहे हैं...',
      saveCity: 'शहर पिन करें',
      saved: 'पिन किया गया',
      pinnedLabel: 'पसंदीदा शहर:',
      noResults: 'कोई शहर नहीं मिला:',
    },
    pollutants: {
      heading: 'प्रदूषक विवरण',
      subheading: 'सतही सांद्रता माइक्रोग्राम प्रति घन मीटर (µg/m³) में',
      whoRef: 'WHO 24 घंटे मानक',
      descriptions: {
        pm2_5: '≤ 2.5 µm के सूक्ष्म कण जो फेफड़ों में गहराई तक प्रवेश कर सकते हैं।',
        pm10: '≤ 10 µm के धूल, पराग और निलंबित कण।',
        no2: 'ट्रैफिक और ईंधन दहन से निकलने वाली गैस जो श्वसन तंत्र को प्रभावित करती है।',
        o3: 'धूप और उत्सर्जन की रासायनिक क्रिया से बनने वाला ओज़ोन स्तर।',
      },
      names: {
        pm2_5: 'सूक्ष्म कण (PM2.5)',
        pm10: 'मोटे कण (PM10)',
        no2: 'नाइट्रोजन डाइऑक्साइड',
        o3: 'सतही ओज़ोन',
      },
    },
    comparative: {
      heading: 'बहु-शहर तुलनात्मक AQI रुझान (24 घंटे)',
      subheading: 'दिल्ली, बीजिंग, लंदन और न्यूयॉर्क के लिए एक साथ 24-घंटे का Open-Meteo AQI रुझान',
      toggleHint: 'प्रति घंटे तुलना देखने के लिए किसी शहर पर क्लिक करें या होवर करें',
      liveNow: 'अभी',
    },
    pinnedComparison: {
      heading: 'पिन किए गए शहरों की तुलना',
      subheading: 'आपके पसंदीदा शहरों की लाइव वायु गुणवत्ता एक साथ देखें',
      switchCity: 'खोलें',
      unpin: 'हटाएं',
      cigaretteEqUnit: 'सिगरेट/दिन समतुल्य',
    },
    cigaretteMetric: {
      title: 'दैनिक PM2.5 सिगरेट समतुल्य',
      perDayUnit: 'सिगरेट / दिन',
      note: 'बर्कले अर्थ अनुमान पर आधारित (~22 µg/m³ PM2.5 ≈ 1 सिगरेट प्रति 24 घंटे)।',
      lowNote: 'स्वच्छ हवा के बराबर न्यूनतम कण श्वसन भार।',
    },
    bestHours: {
      title: 'कम प्रदूषण वाले सबसे अच्छे घंटे',
      subtitle: 'अगले 24 घंटों में सबसे स्वच्छ लगातार बाहरी समय',
      avgLabel: 'औसत',
      windowTip: 'टहलने, बाहरी कामों या घर की खिड़कियां खोलकर हवा बदलने का सबसे उपयुक्त समय।',
    },
    precautions: {
      heading: 'स्वास्थ्य सावधानियां',
      subtitlePrefix: 'वर्तमान वायु गुणवत्ता के आधार पर व्यावहारिक सलाह —',
      scaleHeading: 'AQI स्तर तालिका',
      scaleSubtitle: 'सभी रीडिंग में उपयोग किए जाने वाले US EPA वायु गुणवत्ता मानक।',
      currentMarker: 'वर्तमान',
      itemsByTier: {
        good: [
          {
            title: 'बाहरी व्यायाम के लिए उपयुक्त',
            detail: 'दौड़ना, साइकिल चलाना और बाहरी खेल बिना किसी श्वसन दबाव के सुरक्षित हैं।',
            category: 'outdoor',
          },
          {
            title: 'कमरे में ताज़ी हवा आने दें',
            detail: 'ताज़ी हवा के संचार और CO2 कम करने के लिए खिड़कियां खोलें।',
            category: 'indoor',
          },
          {
            title: 'मास्क की आवश्यकता नहीं',
            detail: 'सामान्य दैनिक गतिविधियों में बाहर मास्क पहनना आवश्यक नहीं है।',
            category: 'mask',
          },
          {
            title: 'संवेदनशील समूहों के लिए कम जोखिम',
            detail: 'बच्चे, बुजुर्ग और अस्थमा रोगी आराम से बाहर सक्रिय रह सकते हैं।',
            category: 'sensitive',
          },
        ],
        moderate: [
          {
            title: 'कठिन बाहरी कसरत में संतुलन रखें',
            detail: 'बाहर व्यायाम मध्यम गति से करें और गले में खराश महसूस हो तो आराम करें।',
            category: 'outdoor',
          },
          {
            title: 'स्वच्छ घंटों में वेंटिलेशन करें',
            detail: '24-घंटे के पूर्वानुमान में कम AQI वाले घंटों में ही खिड़कियां खोलें।',
            category: 'indoor',
          },
          {
            title: 'भारी ट्रैफिक में वैकल्पिक मास्क',
            detail: 'भीड़भाड़ वाली सड़कों पर यात्रा करते समय N95/KN95 मास्क पहनना बेहतर रहेगा।',
            category: 'mask',
          },
          {
            title: 'संवेदनशील लक्षणों पर ध्यान दें',
            detail: 'अस्थमा या हृदय रोग वाले व्यक्ति अपनी आवश्यक दवाएं साथ रखें।',
            category: 'sensitive',
          },
        ],
        poor: [
          {
            title: 'कठिन व्यायाम घर के अंदर करें',
            detail: 'हवा साफ होने तक बाहर लंबी दौड़ या भारी खेलों से बचें।',
            category: 'outdoor',
          },
          {
            title: 'खिड़कियां बंद रखें और एयर प्यूरीफायर चलाएं',
            detail: 'बाहरी धूल रोकने के लिए खिड़कियां बंद रखें और HEPA प्यूरीफायर का उपयोग करें।',
            category: 'indoor',
          },
          {
            title: 'बाहर निकलते समय N95 / FFP2 मास्क पहनें',
            detail: 'आवागमन और बाहरी कामों के दौरान अच्छी फिटिंग वाला मास्क लगाएं।',
            category: 'mask',
          },
          {
            title: 'संवेदनशील व्यक्तियों की सुरक्षा करें',
            detail: 'बच्चे, वरिष्ठ नागरिक और सांस के मरीज बाहर कम समय बिताएं।',
            category: 'sensitive',
          },
        ],
        severe: [
          {
            title: 'अनावश्यक रूप से बाहर न निकलें',
            detail: 'हवा की स्थिति सुधरने तक बाहरी सैर, व्यायाम और खुले काम स्थगित करें।',
            category: 'outdoor',
          },
          {
            title: 'HEPA फिल्ट्रेशन लगातार चलाएं',
            detail: 'सभी दरवाजे और खिड़कियां बंद रखें और इनडोर एयर प्यूरीफायर चालू रखें।',
            category: 'indoor',
          },
          {
            title: 'बाहर हमेशा सील्ड N95 / N99 मास्क पहनें',
            detail: 'गंभीर स्तर पर कपड़े या सर्जिकल मास्क PM2.5 कणों को नहीं रोक पाते।',
            category: 'mask',
          },
          {
            title: 'संवेदनशील लोगों के लिए उच्च सतर्कता',
            detail: 'बच्चों, बुजुर्गों और हृदय/फेफड़े के मरीजों को घर के अंदर सुरक्षित रखें।',
            category: 'sensitive',
          },
        ],
      },
      scaleGuidance: {
        good: 'सभी बाहरी गतिविधियों और प्राकृतिक वेंटिलेशन के लिए सुरक्षित।',
        moderate: 'संवेदनशील व्यक्तियों को लंबे बाहरी परिश्रम में सावधानी रखनी चाहिए।',
        poor: 'बाहरी व्यायाम सीमित करें; भारी ट्रैफिक के पास N95 मास्क पहनें।',
        severe: 'HEPA फिल्ट्रेशन के साथ अंदर रहें और बाहर सील्ड रेस्पिरेटर पहनें।',
      },
    },
    activities: {
      heading: 'गतिविधि उपयुक्तता',
      running: 'बाहरी दौड़ और साइकिलिंग',
      children: 'बच्चों का खेल और स्कूल',
      commute: 'दैनिक पैदल यात्रा और आवागमन',
      ventilation: 'घर की खिड़की वेंटिलेशन',
      verdicts: {
        good: 'अनुशंसित',
        moderate: 'सावधानी बरतें',
        poor: 'सीमित करें',
        severe: 'बाहर न जाएं',
      },
      notes: {
        running: {
          good: 'बाहर पूरा सहनशक्ति प्रशिक्षण सुरक्षित है।',
          moderate: 'गति मध्यम रखें और भीड़भाड़ वाली सड़कों से दूर रहें।',
          poor: 'तेज कार्डियो को साफ हवा वाले इनडोर स्थान पर स्थानांतरित करें।',
          severe: 'सभी व्यायाम घर के अंदर करें; बाहरी दौड़ से बचें।',
        },
        children: {
          good: 'बाहर खेलकूद और गतिविधियां पूरी तरह सुरक्षित हैं।',
          moderate: 'खेल के दौरान अस्थमा प्रभावित बच्चों पर ध्यान रखें।',
          poor: 'बाहरी खेल का समय घटाएं और कठिन अभ्यास से बचें।',
          severe: 'बच्चों को शुद्ध हवा वाले कमरों के अंदर ही रखें।',
        },
        commute: {
          good: 'आरामदायक हवा; मास्क की आवश्यकता नहीं।',
          moderate: 'व्यस्त ट्रैफिक मार्गों पर पार्टिकुलेट मास्क उपयोगी रहेगा।',
          poor: 'बाहर यात्रा के दौरान फिटेड N95/FFP2 मास्क पहनें।',
          severe: 'बाहर निकलना न्यूनतम रखें; जरूरी होने पर N95/N99 मास्क पहनें।',
        },
        ventilation: {
          good: 'ताज़ी हवा के लिए खिड़कियां आराम से खोलें।',
          moderate: 'पूर्वानुमान के सबसे कम AQI घंटों में थोड़ी देर हवा आने दें।',
          poor: 'खिड़कियां बंद रखें और HEPA एयर प्यूरीफायर चलाएं।',
          severe: 'खिड़कियां अच्छी तरह बंद रखें और लगातार एयर प्यूरीफायर चलाएं।',
        },
      },
    },
    stationMap: {
      heading: 'इंटरैक्टिव स्टेशन मानचित्र',
      subheading: 'चयनित शहर पर केंद्रित OpenStreetMap दृश्य। लाइव स्टेशन डेटा देखने के लिए किसी भी AQI मार्कर पर होवर या टैप करें।',
      centerPin: 'चयनित स्थान',
      tapHint: 'स्टेशन डेटा देखने के लिए मार्कर पर क्लिक करें',
      noStations: 'पास में कोई WAQI स्टेशन नहीं; Open-Meteo क्षेत्रीय मार्कर दिखाया जा रहा है।',
    },
    shareCard: {
      buttonLabel: 'कार्ड शेयर करें',
      modalTitle: 'वायु गुणवत्ता कार्ड शेयर करें',
      downloadPng: 'PNG डाउनलोड करें',
      shareNative: 'शेयर करें',
      copySummary: 'सारांश कॉपी करें',
      copied: 'कॉपी हो गया',
      exporting: 'तैयार हो रहा है...',
      sourcePrefix: 'स्रोत',
    },
    tabs: {
      pollutants: 'प्रदूषक',
      trends: 'वैश्विक रुझान',
      pinned: 'पिन शहर',
      chart: 'पूर्वानुमान ग्राफ़',
      table: '24 घंटे तालिका',
      guidance: 'सलाह और गतिविधियाँ',
      benchmarks: 'WHO और AQI मानक',
      stationInfo: 'स्टेशन विवरण',
      nearbyStations: 'नज़दीकी स्टेशन',
    },
    footerText: 'Breathe · Open-Meteo वैश्विक मॉडल और WAQI ग्राउंड मॉनिटरिंग स्टेशन',
  },
};
