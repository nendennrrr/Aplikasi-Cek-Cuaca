import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  CloudSunRain,
  Moon,
  Snowflake,
  Sun,
  Wind,
} from "lucide-react";

export const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
export const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  precipitation_probability_max: number[];
  uv_index_max: number[];
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  weather_code: number[];
  precipitation_probability: number[];
  is_day: number[];
}

export interface Forecast {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  current: CurrentWeather;
  current_units: Record<string, string>;
  daily: DailyWeather;
  hourly: HourlyWeather;
}

export async function searchLocations(query: string): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(trimmed)}&count=5&language=id&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal mencari lokasi (${res.status})`);
  const data = (await res.json()) as { results?: GeoLocation[] };
  return data.results ?? [];
}

export async function getForecast(latitude: number, longitude: number): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_probability_max,uv_index_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Gagal mengambil data cuaca (${res.status})`);
  return (await res.json()) as Forecast;
}

/* ---------------- WMO weather codes ---------------- */

export interface WeatherMeta {
  label: string;
  icon: LucideIcon;
  nightIcon: LucideIcon;
  /** tailwind text color class for the icon */
  color: string;
}

const CLEAR: WeatherMeta = { label: "Cerah", icon: Sun, nightIcon: Moon, color: "text-amber-400" };
const PARTLY_CLOUDY: WeatherMeta = { label: "Cerah Berawan", icon: CloudSun, nightIcon: CloudMoon, color: "text-amber-300" };
const OVERCAST: WeatherMeta = { label: "Berawan", icon: Cloud, nightIcon: Cloud, color: "text-gray-400" };
const FOG: WeatherMeta = { label: "Berkabut", icon: CloudFog, nightIcon: CloudFog, color: "text-gray-400" };
const DRIZZLE: WeatherMeta = { label: "Gerimis", icon: CloudDrizzle, nightIcon: CloudDrizzle, color: "text-rose-300" };
const RAIN: WeatherMeta = { label: "Hujan", icon: CloudRain, nightIcon: CloudRain, color: "text-rose-500" };
const FREEZING_RAIN: WeatherMeta = { label: "Hujan Beku", icon: CloudRain, nightIcon: CloudRain, color: "text-rose-400" };
const SNOW: WeatherMeta = { label: "Bersalju", icon: CloudSnow, nightIcon: CloudSnow, color: "text-gray-300" };
const SNOW_GRAINS: WeatherMeta = { label: "Butiran Salju", icon: Snowflake, nightIcon: Snowflake, color: "text-gray-300" };
const RAIN_SHOWER: WeatherMeta = { label: "Hujan Lokal", icon: CloudSunRain, nightIcon: CloudRain, color: "text-rose-400" };
const HEAVY_RAIN_SHOWER: WeatherMeta = { label: "Hujan Lebat Lokal", icon: CloudRain, nightIcon: CloudRain, color: "text-rose-600" };
const SNOW_SHOWER: WeatherMeta = { label: "Salju Lokal", icon: CloudSnow, nightIcon: CloudSnow, color: "text-gray-300" };
const THUNDERSTORM: WeatherMeta = { label: "Badai Petir", icon: CloudLightning, nightIcon: CloudLightning, color: "text-amber-600" };
const THUNDERSTORM_HAIL: WeatherMeta = { label: "Badai Petir + Hujan Es", icon: CloudHail, nightIcon: CloudHail, color: "text-rose-600" };
const UNKNOWN: WeatherMeta = { label: "Tidak Diketahui", icon: Wind, nightIcon: Wind, color: "text-muted-foreground" };

const WMO: Record<number, WeatherMeta> = {
  0: CLEAR,
  1: PARTLY_CLOUDY,
  2: PARTLY_CLOUDY,
  3: OVERCAST,
  45: FOG,
  48: FOG,
  51: DRIZZLE,
  53: DRIZZLE,
  55: DRIZZLE,
  56: FREEZING_RAIN,
  57: FREEZING_RAIN,
  61: RAIN,
  63: RAIN,
  65: HEAVY_RAIN_SHOWER,
  66: FREEZING_RAIN,
  67: FREEZING_RAIN,
  71: SNOW,
  73: SNOW,
  75: SNOW,
  77: SNOW_GRAINS,
  80: RAIN_SHOWER,
  81: RAIN_SHOWER,
  82: HEAVY_RAIN_SHOWER,
  85: SNOW_SHOWER,
  86: SNOW_SHOWER,
  95: THUNDERSTORM,
  96: THUNDERSTORM_HAIL,
  99: THUNDERSTORM_HAIL,
};

export function weatherMeta(code: number): WeatherMeta {
  return WMO[code] ?? UNKNOWN;
}

export function WeatherIcon({
  code,
  isDay = true,
  className,
  animated = true,
}: {
  code: number;
  isDay?: boolean;
  className?: string;
  animated?: boolean;
}) {
  const meta = weatherMeta(code);
  const Icon = isDay ? meta.icon : meta.nightIcon;
  return (
    <Icon
      className={cn(className ?? meta.color, animated ? iconAnimation(code, isDay) : undefined)}
      aria-label={meta.label}
    />
  );
}

/** subtle looping animation per weather kind */
export function iconAnimation(code: number, isDay = true): string {
  if (code === 0) return isDay ? "animate-spin-slow" : "animate-pulse-slow";
  if (code === 1 || code === 2) return "animate-float";
  if (code === 3) return "";
  if (code === 45 || code === 48) return "animate-drift";
  if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return "animate-float";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "animate-spin-slow";
  if (code >= 95) return "animate-pulse";
  return "";
}

/* ---------------- adaptive page + hero theme ---------------- */

export interface WeatherTheme {
  /** gradient for page background */
  page: string;
  /** gradient for hero card + accents */
  hero: string;
  orb1: string;
  orb2: string;
  orb3: string;
}

const THEME_DAY_CLEAR: WeatherTheme = {
  page: "from-amber-100 via-orange-50 to-rose-100",
  hero: "from-amber-400 via-orange-400 to-rose-400",
  orb1: "bg-amber-300/50 animate-pulse",
  orb2: "bg-orange-300/50 animate-pulse",
  orb3: "bg-rose-200/50 animate-pulse",
};

const THEME_NIGHT_CLEAR: WeatherTheme = {
  page: "from-stone-100 via-zinc-100 to-rose-100",
  hero: "from-stone-800 via-zinc-800 to-stone-900",
  orb1: "bg-rose-300/40 animate-pulse",
  orb2: "bg-amber-300/40 animate-pulse",
  orb3: "bg-stone-400/40 animate-pulse",
};

const THEME_CLOUDY: WeatherTheme = {
  page: "from-stone-100 via-gray-100 to-zinc-200",
  hero: "from-gray-500 via-stone-500 to-zinc-600",
  orb1: "bg-gray-300/50 animate-pulse",
  orb2: "bg-stone-300/50 animate-pulse",
  orb3: "bg-zinc-300/50 animate-pulse",
};

const THEME_RAIN: WeatherTheme = {
  page: "from-stone-100 via-gray-100 to-zinc-200",
  hero: "from-stone-600 via-zinc-600 to-gray-700",
  orb1: "bg-stone-300/50 animate-pulse",
  orb2: "bg-rose-300/50 animate-pulse",
  orb3: "bg-gray-400/50 animate-pulse",
};

const THEME_STORM: WeatherTheme = {
  page: "from-rose-100 via-stone-100 to-zinc-200",
  hero: "from-zinc-800 via-stone-900 to-zinc-900",
  orb1: "bg-rose-400/50 animate-pulse",
  orb2: "bg-stone-500/50 animate-pulse",
  orb3: "bg-zinc-500/50 animate-pulse",
};

const THEME_SNOW: WeatherTheme = {
  page: "from-white via-gray-50 to-stone-100",
  hero: "from-gray-400 via-stone-400 to-zinc-500",
  orb1: "bg-gray-200/60 animate-pulse",
  orb2: "bg-stone-200/60 animate-pulse",
  orb3: "bg-white/70 animate-pulse",
};

const THEME_FOG: WeatherTheme = {
  page: "from-zinc-100 via-stone-100 to-gray-200",
  hero: "from-zinc-500 via-gray-500 to-stone-600",
  orb1: "bg-zinc-300/50 animate-pulse",
  orb2: "bg-gray-300/50 animate-pulse",
  orb3: "bg-stone-300/50 animate-pulse",
};

export function weatherTheme(code: number, isDay: boolean): WeatherTheme {
  if (code === 0 || code === 1) return isDay ? THEME_DAY_CLEAR : THEME_NIGHT_CLEAR;
  if (code === 2 || code === 3) return THEME_CLOUDY;
  if (code === 45 || code === 48) return THEME_FOG;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return THEME_RAIN;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return THEME_SNOW;
  if (code >= 95) return THEME_STORM;
  return isDay ? THEME_DAY_CLEAR : THEME_NIGHT_CLEAR;
}

/* ---------------- formatting helpers ---------------- */

export function formatTemp(value: number): string {
  return `${Math.round(value)}°`;
}

export function formatTime(iso: string): string {
  // "2026-12-02T05:45" -> "05:45"
  return iso.length >= 16 ? iso.slice(11, 16) : iso;
}

export function formatDay(iso: string, index: number): string {
  if (index === 0) return "Hari ini";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("id-ID", { weekday: "long" });
}

export function formatShortDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("id-ID", { weekday: "short" });
}

export function windDirection(deg: number): string {
  const dirs = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"];
  return dirs[Math.round(deg / 45) % 8];
}

export function uvLabel(uv: number): string {
  if (uv < 3) return "Rendah";
  if (uv < 6) return "Sedang";
  if (uv < 8) return "Tinggi";
  if (uv < 11) return "Sangat tinggi";
  return "Ekstrem";
}
