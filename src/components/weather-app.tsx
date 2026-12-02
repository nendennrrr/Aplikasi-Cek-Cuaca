"use client";

import * as React from "react";
import {
  Clock,
  Cloud,
  Droplets,
  Gauge,
  LocateFixed,
  LoaderCircle,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  Sunrise,
  Sunset,
  Thermometer,
  TriangleAlert,
  Umbrella,
  Wind,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  type Forecast,
  type GeoLocation,
  WeatherIcon,
  formatDay,
  formatTemp,
  formatTime,
  getForecast,
  searchLocations,
  uvLabel,
  weatherMeta,
  weatherTheme,
  windDirection,
} from "@/lib/weather";

const DEFAULT_LOCATION: GeoLocation = {
  id: 1642911,
  name: "Jakarta",
  latitude: -6.21462,
  longitude: 106.84513,
  country: "Indonesia",
  country_code: "ID",
  admin1: "Jakarta",
  timezone: "Asia/Jakarta",
};

interface HourlyEntry {
  time: string;
  temperature: number;
  code: number;
  precipProb: number;
  isDay: boolean;
}

const GLASS =
  "border-white/40 bg-card/70 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-card/60";

export function WeatherApp() {
  const [query, setQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<GeoLocation[]>([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [searching, setSearching] = React.useState(false);

  const [location, setLocation] = React.useState<GeoLocation>(DEFAULT_LOCATION);
  const [forecast, setForecast] = React.useState<Forecast | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  /* ---------- data ---------- */

  const loadForecast = React.useCallback(async (loc: GeoLocation) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getForecast(loc.latitude, loc.longitude);
      setForecast(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data cuaca.");
      setForecast(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    async function initialLoad() {
      try {
        const data = await getForecast(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
        if (!cancelled) setForecast(data);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Gagal memuat data cuaca.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void initialLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectLocation = React.useCallback(
    (loc: GeoLocation) => {
      setLocation(loc);
      setSuggestions([]);
      setShowSuggestions(false);
      setQuery("");
      void loadForecast(loc);
    },
    [loadForecast],
  );

  /* ---------- search ---------- */

  const runSearch = React.useCallback(
    async (q: string) => {
      if (!q.trim()) return;
      setSearching(true);
      try {
        const results = await searchLocations(q);
        if (results.length === 1) {
          selectLocation(results[0]);
        } else {
          setSuggestions(results);
          setShowSuggestions(true);
        }
      } catch {
        setSuggestions([]);
        setShowSuggestions(true);
      } finally {
        setSearching(false);
      }
    },
    [selectLocation],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  /* ---------- geolocation ---------- */

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      setError("Browser kamu tidak mendukung geolocation.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        selectLocation({
          id: 0,
          name: "Lokasi saya",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setLoading(false);
        setError("Tidak bisa mengambil lokasi. Izinkan akses lokasi di browser kamu.");
      },
      { timeout: 10000 },
    );
  };

  /* ---------- derived ---------- */

  const hourly = buildHourly(forecast);
  const current = forecast?.current;
  const daily = forecast?.daily;
  const currentMeta = current ? weatherMeta(current.weather_code) : null;
  const theme = current ? weatherTheme(current.weather_code, current.is_day === 1) : weatherTheme(1, true);
  const locationSubtitle = [location.admin1, location.country].filter(Boolean).join(", ");

  /* ---------- render ---------- */

  return (
    <div
      className={cn(
        "relative min-h-screen overflow-hidden bg-gradient-to-br transition-colors duration-1000",
        theme.page,
      )}
    >
      {/* decorative orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className={cn("absolute -top-24 -left-24 size-96 rounded-full blur-3xl", theme.orb1)} />
        <div className={cn("absolute top-1/3 -right-24 size-80 rounded-full blur-3xl", theme.orb2)} />
        <div className={cn("absolute -bottom-24 left-1/4 size-72 rounded-full blur-3xl", theme.orb3)} />
      </div>

      <div className="relative mx-auto w-full max-w-5xl space-y-6 px-4 py-8 md:px-6">
        {/* header */}
        <header className="animate-in space-y-5 duration-500 fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                theme.hero,
              )}
            >
              <Thermometer className="size-6" />
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-500 bg-clip-text text-2xl font-bold tracking-tight text-transparent md:text-3xl dark:from-white dark:via-zinc-200 dark:to-zinc-400">
                Cek Cuaca
              </h1>
              <p className="text-sm text-muted-foreground">
                Cuaca terkini & prakiraan 7 hari · data gratis dari Open-Meteo
              </p>
            </div>
          </div>

          {/* search */}
          <form onSubmit={handleSubmit} className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                placeholder="Cari kota, mis. Bandung, Yogyakarta, Surabaya..."
                className="h-11 rounded-xl border-white/50 bg-background/70 pl-9 shadow-sm backdrop-blur focus-visible:ring-2"
                aria-label="Cari kota"
              />
              {/* suggestions */}
              {showSuggestions && (
                <div className="absolute z-30 mt-2 w-full animate-in overflow-hidden rounded-xl border border-white/50 bg-popover/95 shadow-2xl backdrop-blur-xl duration-200 fade-in slide-in-from-top-2">
                  {suggestions.length === 0 ? (
                    <p className="px-3 py-2.5 text-sm text-muted-foreground">
                      Lokasi tidak ditemukan. Coba nama kota lain.
                    </p>
                  ) : (
                    suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectLocation(s)}
                        className="flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent"
                      >
                        <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span>
                          <span className="font-medium">{s.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {[s.admin1, s.country].filter(Boolean).join(", ")}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <Button type="submit" disabled={searching || !query.trim()} className="h-11 rounded-xl px-5 shadow-sm">
              {searching ? <LoaderCircle className="animate-spin" /> : <Search />}
              <span className="hidden sm:inline">Cari</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={useMyLocation}
              title="Gunakan lokasi saya"
              className="h-11 rounded-xl border-white/50 bg-background/70 px-4 shadow-sm backdrop-blur hover:bg-accent"
            >
              <LocateFixed />
              <span className="hidden sm:inline">Lokasi saya</span>
            </Button>
          </form>
        </header>

        {/* error */}
        {error && !loading && (
          <Card className={cn(GLASS, "animate-in duration-300 fade-in")}>
            <CardContent className="flex items-center gap-3">
              <TriangleAlert className="size-5 shrink-0 text-destructive" />
              <p className="flex-1 text-sm">{error}</p>
              <Button variant="outline" size="sm" onClick={() => void loadForecast(location)}>
                <RefreshCw /> Coba lagi
              </Button>
            </CardContent>
          </Card>
        )}

        {/* HERO current weather */}
        <Card
          className={cn(
            "animate-in overflow-hidden border-0 text-white shadow-2xl duration-500 fade-in slide-in-from-bottom-4",
            loading
              ? "bg-gradient-to-br from-stone-400 to-stone-500"
              : `bg-gradient-to-br ${theme.hero}`,
          )}
        >
          {/* glow */}
          <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-white/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full bg-white/10 blur-3xl" />

          <CardContent className="relative space-y-5">
            {/* location row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-medium text-white/90">
                <MapPin className="size-4" />
                {location.name}
                {locationSubtitle && <span className="font-normal text-white/70">· {locationSubtitle}</span>}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/70">
                <Clock className="size-3.5" />
                {forecast && current
                  ? `${formatTime(current.time)} ${forecast.timezone_abbreviation} · ${forecast.timezone}`
                  : "Memuat waktu..."}
              </div>
            </div>

            {loading ? (
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="space-y-3">
                  <Skeleton className="h-16 w-36 bg-white/20" />
                  <Skeleton className="h-4 w-40 bg-white/20" />
                </div>
                <Skeleton className="size-24 rounded-full bg-white/20" />
              </div>
            ) : current && currentMeta ? (
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <div className="flex items-start gap-3">
                    <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-7xl font-bold tracking-tight text-transparent md:text-8xl">
                      {formatTemp(current.temperature_2m)}
                    </span>
                    <WeatherIcon
                      code={current.weather_code}
                      isDay={current.is_day === 1}
                      className={`mt-3 size-14 drop-shadow-lg md:size-16 ${currentMeta.color}`}
                    />
                  </div>
                  <p className="mt-1 text-lg font-semibold text-white">{currentMeta.label}</p>
                  <p className="text-sm text-white/80">
                    Terasa seperti {formatTemp(current.apparent_temperature)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge className="border-white/30 bg-white/15 text-white hover:bg-white/25">
                      <Thermometer /> Min {daily ? formatTemp(daily.temperature_2m_min[0]) : "—"}
                    </Badge>
                    <Badge className="border-white/30 bg-white/15 text-white hover:bg-white/25">
                      Max {daily ? formatTemp(daily.temperature_2m_max[0]) : "—"}
                    </Badge>
                    {daily && (
                      <Badge className="border-white/30 bg-white/15 text-white hover:bg-white/25">
                        <Umbrella /> {daily.precipitation_probability_max[0]}% hujan
                      </Badge>
                    )}
                  </div>
                </div>

                {/* sunrise / sunset */}
                {daily && (
                  <div className="flex gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur">
                    <div className="flex items-center gap-2 text-sm">
                      <Sunrise className="size-5 text-amber-300" />
                      <div>
                        <p className="font-semibold">{formatTime(daily.sunrise[0])}</p>
                        <p className="text-xs text-white/70">Sunrise</p>
                      </div>
                    </div>
                    <div className="w-px bg-white/20" />
                    <div className="flex items-center gap-2 text-sm">
                      <Sunset className="size-5 text-orange-300" />
                      <div>
                        <p className="font-semibold">{formatTime(daily.sunset[0])}</p>
                        <p className="text-xs text-white/70">Sunset</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              !error && <p className="text-sm text-white/80">Tidak ada data.</p>
            )}

            {/* footer row: coords */}
            {!loading && current && (
              <div className="flex items-center gap-1.5 border-t border-white/20 pt-4 text-xs text-white/70">
                <Navigation className="size-3.5" />
                {location.latitude.toFixed(3)}, {location.longitude.toFixed(3)}
              </div>
            )}
          </CardContent>
        </Card>

        {/* DETAIL */}
        {!loading && current && (
          <Card className={cn(GLASS, "animate-in duration-500 fade-in slide-in-from-bottom-4")}>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <DetailItem icon={<Droplets className="size-4" />} label="Kelembapan" value={`${current.relative_humidity_2m}%`} />
                <DetailItem
                  icon={<Wind className="size-4" />}
                  label="Angin"
                  value={`${Math.round(current.wind_speed_10m)} km/j`}
                  sub={`${windDirection(current.wind_direction_10m)} · hembusan ${Math.round(current.wind_gusts_10m)}`}
                />
                <DetailItem icon={<Gauge className="size-4" />} label="Tekanan" value={`${Math.round(current.pressure_msl)} hPa`} />
                <DetailItem icon={<Cloud className="size-4" />} label="Tutupan awan" value={`${current.cloud_cover}%`} />
                <DetailItem
                  icon={<Umbrella className="size-4" />}
                  label="Curah hujan"
                  value={`${current.precipitation} mm`}
                  sub={current.rain > 0 ? `hujan ${current.rain} mm` : undefined}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* HOURLY */}
        <Card className={cn(GLASS, "animate-in duration-500 fade-in slide-in-from-bottom-4")}>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Clock className="size-4 text-primary" /> Prakiraan per jam
              </h2>
              <Badge variant="secondary">24 jam ke depan</Badge>
            </div>
            {loading ? (
              <div className="flex gap-3 overflow-hidden">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-16 shrink-0" />
                ))}
              </div>
            ) : hourly.length > 0 ? (
              <div className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-2">
                {hourly.map((h, i) => (
                  <div
                    key={h.time}
                    className={cn(
                      "group flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl border px-1 py-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md",
                      i === 0
                        ? `border-transparent bg-gradient-to-b ${theme.hero} text-white`
                        : "border-border/50 bg-background/60 hover:bg-accent",
                    )}
                  >
                    <span className={cn("text-xs font-medium", i === 0 ? "text-white" : "text-muted-foreground")}>
                      {i === 0 ? "Kini" : formatTime(h.time)}
                    </span>
                    <WeatherIcon
                      code={h.code}
                      isDay={h.isDay}
                      className={`size-5 transition-transform duration-200 group-hover:scale-110 ${
                        i === 0 ? "text-white" : weatherMeta(h.code).color
                      }`}
                    />
                    <span className="text-sm font-semibold">{formatTemp(h.temperature)}</span>
                    <span className={cn("flex items-center gap-0.5 text-[10px]", i === 0 ? "text-white/80" : "text-rose-500")}>
                      <Droplets className="size-3" />
                      {h.precipProb}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Tidak ada data per jam.</p>
            )}
          </CardContent>
        </Card>

        {/* DAILY */}
        <Card className={cn(GLASS, "animate-in duration-500 fade-in slide-in-from-bottom-4")}>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Sunrise className="size-4 text-primary" /> Prakiraan 7 hari
              </h2>
              <Badge variant="secondary">Min–max & peluang hujan</Badge>
            </div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : daily ? (
              <div className="divide-y divide-border/50">
                {daily.time.map((day, i) => {
                  const min = daily.temperature_2m_min[i];
                  const max = daily.temperature_2m_max[i];
                  const code = daily.weather_code[i];
                  const meta = weatherMeta(code);
                  const weekMin = Math.min(...daily.temperature_2m_min);
                  const weekMax = Math.max(...daily.temperature_2m_max);
                  const span = Math.max(weekMax - weekMin, 1);
                  const left = ((min - weekMin) / span) * 100;
                  const width = Math.max(((max - min) / span) * 100, 4);
                  return (
                    <div
                      key={day}
                      className="group flex items-center gap-3 rounded-lg px-1 py-3 text-sm transition-colors hover:bg-accent/50"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <span className="w-24 shrink-0 font-medium">{formatDay(day, i)}</span>
                      <WeatherIcon
                        code={code}
                        className={`size-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${meta.color}`}
                      />
                      <span className="hidden w-28 shrink-0 text-xs text-muted-foreground sm:block">
                        {meta.label}
                      </span>
                      <span className="flex w-12 shrink-0 items-center gap-1 text-xs text-rose-500">
                        <Droplets className="size-3" />
                        {daily.precipitation_probability_max[i]}%
                      </span>
                      <span className="w-10 shrink-0 text-right text-muted-foreground">{formatTemp(min)}</span>
                      <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="absolute inset-y-0 rounded-full bg-gradient-to-r from-rose-400 to-amber-400"
                          style={{ left: `${left}%`, width: `${width}%` }}
                        />
                      </div>
                      <span className="w-10 shrink-0 font-semibold">{formatTemp(max)}</span>
                      <span className="hidden w-14 shrink-0 text-right text-xs text-muted-foreground md:block">
                        UV {uvLabel(daily.uv_index_max[i])}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Tidak ada data harian.</p>
            )}
          </CardContent>
        </Card>

        <footer className="pb-4 text-center text-xs text-muted-foreground">
          Data cuaca © Open-Meteo.com · Kode cuaca standar WMO · Dibuat dengan Next.js, shadcn/ui & lucide
        </footer>
      </div>
    </div>
  );
}

function buildHourly(forecast: Forecast | null): HourlyEntry[] {
  if (!forecast) return [];
  const { hourly } = forecast;
  const now = new Date(forecast.current.time).getTime();
  const entries: HourlyEntry[] = hourly.time.map((t, i) => ({
    time: t,
    temperature: hourly.temperature_2m[i],
    code: hourly.weather_code[i],
    precipProb: hourly.precipitation_probability?.[i] ?? 0,
    isDay: (hourly.is_day?.[i] ?? 1) === 1,
  }));
  const upcoming = entries.filter((e) => new Date(e.time).getTime() >= now - 3600_000);
  return (upcoming.length ? upcoming : entries).slice(0, 24);
}

function DetailItem({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-border/50 bg-background/60 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-1.5 font-semibold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

