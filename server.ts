import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function clamp(num: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, num));
}

function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function parseFiniteNumber(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

interface WaqiBoundsItem {
  lat: number;
  lon: number;
  uid: number;
  aqi: string | number;
  station?: {
    name?: string;
    time?: string;
  };
}

interface WaqiFeedData {
  idx: number;
  aqi: number | string;
  dominentpol?: string;
  city?: {
    name?: string;
    geo?: [number, number];
  };
  iaqi?: Record<string, {v?: number}>;
  time?: {
    s?: string;
    tz?: string;
    iso?: string;
  };
  attributions?: Array<{name?: string; url?: string}>;
}

function normalizeStationFeed(feed: WaqiFeedData, refLat?: number, refLon?: number) {
  const aqiNum = parseFiniteNumber(feed.aqi);
  if (aqiNum === null || aqiNum < 0) return null;

  const geo = Array.isArray(feed.city?.geo) && feed.city.geo.length === 2 ? feed.city.geo : null;
  const lat = geo ? Number(geo[0]) : refLat ?? 0;
  const lon = geo ? Number(geo[1]) : refLon ?? 0;
  const distanceKm =
    typeof refLat === 'number' && typeof refLon === 'number'
      ? Number(haversineKm(refLat, refLon, lat, lon).toFixed(1))
      : null;

  const iaqi = feed.iaqi ?? {};
  const attributions = Array.isArray(feed.attributions)
    ? feed.attributions
        .map((att) => ({
          name: typeof att.name === 'string' ? att.name.slice(0, 120) : '',
          url: sanitizeHttpUrl(att.url),
        }))
        .filter((att) => att.name.length > 0)
        .slice(0, 3)
    : [];

  return {
    uid: Number(feed.idx),
    name: typeof feed.city?.name === 'string' ? feed.city.name : `Station #${feed.idx}`,
    aqi: Math.round(aqiNum),
    dominantPollutant: typeof feed.dominentpol === 'string' ? feed.dominentpol : null,
    latitude: lat,
    longitude: lon,
    distanceKm,
    updatedIso: feed.time?.iso ?? feed.time?.s ?? null,
    pollutants: {
      pm25: parseFiniteNumber(iaqi.pm25?.v),
      pm10: parseFiniteNumber(iaqi.pm10?.v),
      no2: parseFiniteNumber(iaqi.no2?.v),
      o3: parseFiniteNumber(iaqi.o3?.v),
      co: parseFiniteNumber(iaqi.co?.v),
      so2: parseFiniteNumber(iaqi.so2?.v),
    },
    weather: {
      tempC: parseFiniteNumber(iaqi.t?.v),
      humidityPct: parseFiniteNumber(iaqi.h?.v),
      windMs: parseFiniteNumber(iaqi.w?.v),
    },
    attributions,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      waqiConfigured: Boolean(process.env.WAQI_API_TOKEN?.trim()),
    });
  });

  app.get('/api/waqi/stations', async (req: Request, res: Response) => {
    const lat = parseFiniteNumber(req.query.lat);
    const lon = parseFiniteNumber(req.query.lon);

    if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      res.status(400).json({error: 'Invalid latitude or longitude query parameters.'});
      return;
    }

    const token = process.env.WAQI_API_TOKEN?.trim();
    if (!token) {
      res.json({
        configured: false,
        stations: [],
        nearestStation: null,
      });
      return;
    }

    const latMin = clamp(lat - 0.35, -90, 90).toFixed(4);
    const latMax = clamp(lat + 0.35, -90, 90).toFixed(4);
    const lonMin = clamp(lon - 0.35, -180, 180).toFixed(4);
    const lonMax = clamp(lon + 0.35, -180, 180).toFixed(4);

    const boundsUrl = `https://api.waqi.info/v2/map/bounds?latlng=${latMin},${lonMin},${latMax},${lonMax}&networks=all&token=${encodeURIComponent(
      token
    )}`;
    const geoFeedUrl = `https://api.waqi.info/feed/geo:${lat.toFixed(4)};${lon.toFixed(
      4
    )}/?token=${encodeURIComponent(token)}`;

    try {
      const [boundsResp, geoResp] = await Promise.all([
        fetch(boundsUrl, {signal: AbortSignal.timeout(8000)}),
        fetch(geoFeedUrl, {signal: AbortSignal.timeout(8000)}),
      ]);

      let stations: Array<{
        uid: number;
        name: string;
        aqi: number;
        latitude: number;
        longitude: number;
        distanceKm: number;
        updatedTime: string | null;
      }> = [];

      if (boundsResp.ok) {
        const boundsJson = (await boundsResp.json()) as {
          status?: string;
          data?: WaqiBoundsItem[];
        };
        if (boundsJson.status === 'ok' && Array.isArray(boundsJson.data)) {
          stations = boundsJson.data
            .map((item) => {
              const aqiVal = parseFiniteNumber(item.aqi);
              if (aqiVal === null || aqiVal < 0) return null;
              const sLat = parseFiniteNumber(item.lat);
              const sLon = parseFiniteNumber(item.lon);
              const uid = parseFiniteNumber(item.uid);
              if (sLat === null || sLon === null || uid === null) return null;

              return {
                uid: Math.trunc(uid),
                name:
                  typeof item.station?.name === 'string' && item.station.name.trim().length > 0
                    ? item.station.name.trim()
                    : `Station #${Math.trunc(uid)}`,
                aqi: Math.round(aqiVal),
                latitude: sLat,
                longitude: sLon,
                distanceKm: Number(haversineKm(lat, lon, sLat, sLon).toFixed(1)),
                updatedTime: typeof item.station?.time === 'string' ? item.station.time : null,
              };
            })
            .filter((s): s is NonNullable<typeof s> => s !== null)
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, 12);
        }
      }

      let nearestStation = null;
      if (geoResp.ok) {
        const geoJson = (await geoResp.json()) as {
          status?: string;
          data?: WaqiFeedData;
        };
        if (geoJson.status === 'ok' && geoJson.data) {
          nearestStation = normalizeStationFeed(geoJson.data, lat, lon);
        }
      }

      res.json({
        configured: true,
        stations,
        nearestStation,
      });
    } catch {
      res.status(502).json({
        configured: true,
        error: 'WAQI upstream request failed; Open-Meteo remains active.',
        stations: [],
        nearestStation: null,
      });
    }
  });

  app.get('/api/waqi/station/:uid', async (req: Request, res: Response) => {
    const rawUid = String(req.params.uid ?? '');
    if (!/^[0-9]{1,10}$/.test(rawUid)) {
      res.status(400).json({error: 'Invalid WAQI station ID.'});
      return;
    }

    const token = process.env.WAQI_API_TOKEN?.trim();
    if (!token) {
      res.status(503).json({error: 'WAQI token is not configured on the server.'});
      return;
    }

    const refLat = parseFiniteNumber(req.query.lat) ?? undefined;
    const refLon = parseFiniteNumber(req.query.lon) ?? undefined;

    const feedUrl = `https://api.waqi.info/feed/@${rawUid}/?token=${encodeURIComponent(token)}`;
    try {
      const resp = await fetch(feedUrl, {signal: AbortSignal.timeout(8000)});
      if (!resp.ok) {
        res.status(502).json({error: 'Failed to reach WAQI station feed.'});
        return;
      }

      const json = (await resp.json()) as {status?: string; data?: WaqiFeedData};
      if (json.status !== 'ok' || !json.data) {
        res.status(404).json({error: 'Station reading unavailable.'});
        return;
      }

      const normalized = normalizeStationFeed(json.data, refLat, refLon);
      if (!normalized) {
        res.status(404).json({error: 'Station currently has no live AQI reading.'});
        return;
      }

      res.json({station: normalized});
    } catch {
      res.status(502).json({error: 'Failed to load WAQI station reading.'});
    }
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const {createServer} = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: {
          server: httpServer,
        },
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({'Content-Type': 'text/html'}).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (req: Request, res: Response, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
