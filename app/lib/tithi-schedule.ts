import { Body, MoonPhase, Observer, SearchMoonPhase, SearchRiseSet } from 'astronomy-engine';
import { CITIES, getIndiaDate } from './panchang';

/**
 * Upcoming tithi intervals computed from the same approximate astronomy-engine
 * basis as /panchang: a tithi is each 12 degrees of the Moon-minus-Sun ecliptic
 * longitude, and the "sunrise label" is the tithi present at local sunrise.
 *
 * Nothing here is a ritual date. It does not know the lunar month name, the
 * observed vrat day, a parana window or any tradition-specific rule.
 */

export type TithiKind = 'ekadashi' | 'purnima' | 'amavasya';

type IntervalDef = { startDeg: number; endDeg: number; paksha: 'शुक्ल' | 'कृष्ण' };

const DEFS: Record<TithiKind, IntervalDef[]> = {
  ekadashi: [
    { startDeg: 120, endDeg: 132, paksha: 'शुक्ल' },
    { startDeg: 300, endDeg: 312, paksha: 'कृष्ण' },
  ],
  purnima: [{ startDeg: 168, endDeg: 180, paksha: 'शुक्ल' }],
  amavasya: [{ startDeg: 348, endDeg: 360, paksha: 'कृष्ण' }],
};

export type CityDays = { cityId: string; cityName: string; days: string[] };

export type TithiInterval = {
  kind: TithiKind;
  paksha: 'शुक्ल' | 'कृष्ण';
  start: Date;
  end: Date;
  /** Sunrise-labelled civil dates (YYYY-MM-DD, IST) for the reference city. */
  referenceDays: string[];
  /** Cities whose sunrise-labelled dates differ from the reference city. */
  differingCities: CityDays[];
};

export const REFERENCE_CITY = CITIES[0]; // नई दिल्ली
const DAY_MS = 86_400_000;

const observers = new Map<string, Observer>();
const sunriseCache = new Map<string, Date | null>();

function observerFor(cityId: string): Observer {
  let observer = observers.get(cityId);
  if (!observer) {
    const city = CITIES.find(item => item.id === cityId)!;
    observer = new Observer(city.latitude, city.longitude, 0);
    observers.set(cityId, observer);
  }
  return observer;
}

export function sunriseOn(date: string, cityId: string): Date | null {
  const key = `${date}:${cityId}`;
  if (sunriseCache.has(key)) return sunriseCache.get(key) ?? null;
  const midnight = new Date(`${date}T00:00:00+05:30`);
  const found = SearchRiseSet(Body.Sun, observerFor(cityId), 1, midnight, 1)?.date ?? null;
  if (sunriseCache.size > 4000) sunriseCache.clear();
  sunriseCache.set(key, found);
  return found;
}

function indiaMidnight(date = new Date()): Date {
  return new Date(`${getIndiaDate(date)}T00:00:00+05:30`);
}

function datesBetween(start: Date, end: Date): string[] {
  const first = indiaMidnight(start).getTime();
  const last = indiaMidnight(end).getTime();
  const out: string[] = [];
  for (let t = first; t <= last; t += DAY_MS) out.push(getIndiaDate(new Date(t + 6 * 3_600_000)));
  return out;
}

function sunriseLabelledDays(start: Date, end: Date, startDeg: number, endDeg: number, cityId: string): string[] {
  return datesBetween(start, end).filter(date => {
    const sunrise = sunriseOn(date, cityId);
    if (!sunrise) return false;
    const elongation = MoonPhase(sunrise);
    return elongation >= startDeg && elongation < endDeg;
  });
}

/** Intervals that end after the start of today (IST) and begin within the next `months` months. */
export function upcomingIntervals(kind: TithiKind, months = 12, from = new Date()): TithiInterval[] {
  const windowStart = indiaMidnight(from);
  const windowEnd = new Date(windowStart.getTime() + Math.round(months * 30.4375) * DAY_MS);
  const result: TithiInterval[] = [];

  for (const def of DEFS[kind]) {
    let cursor = new Date(windowStart.getTime() - 2 * DAY_MS);
    for (let guard = 0; guard < 30; guard++) {
      const startTime = SearchMoonPhase(def.startDeg % 360, cursor, 40);
      if (!startTime || startTime.date > windowEnd) break;
      const endTime = SearchMoonPhase(def.endDeg % 360, startTime.date, 5);
      if (!endTime) break;
      if (endTime.date > windowStart) {
        const reference = sunriseLabelledDays(startTime.date, endTime.date, def.startDeg, def.endDeg, REFERENCE_CITY.id);
        const differingCities = CITIES
          .filter(city => city.id !== REFERENCE_CITY.id)
          .map(city => ({ cityId: city.id, cityName: city.name, days: sunriseLabelledDays(startTime.date, endTime.date, def.startDeg, def.endDeg, city.id) }))
          .filter(city => city.days.join() !== reference.join());
        result.push({
          kind, paksha: def.paksha, start: startTime.date, end: endTime.date,
          referenceDays: reference, differingCities,
        });
      }
      cursor = new Date(startTime.date.getTime() + 20 * DAY_MS);
    }
  }
  return result.sort((a, b) => a.start.getTime() - b.start.getTime());
}

// ───────────────────────── tithi names, kshaya / vriddhi ─────────────────────────

const TITHI_NAMES = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'];

/** number: 1-30 (1-15 Shukla, 16-30 Krishna; 15 = Purnima, 30 = Amavasya) */
export function tithiLabel(number: number): { name: string; paksha: string; full: string } {
  const within = ((number - 1) % 15) + 1;
  const name = number === 15 ? 'पूर्णिमा' : number === 30 ? 'अमावस्या' : TITHI_NAMES[within - 1];
  const paksha = number <= 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const full = number === 15 || number === 30 ? name : `${number <= 15 ? 'शुक्ल' : 'कृष्ण'} ${name}`;
  return { name, paksha, full };
}

export function tithiAtSunrise(date: string, cityId: string): number | null {
  const sunrise = sunriseOn(date, cityId);
  return sunrise ? Math.floor(MoonPhase(sunrise) / 12) + 1 : null;
}

export type SkipOrRepeat = {
  type: 'kshaya' | 'vriddhi';
  tithi: number;
  start: Date;
  end: Date;
  /** Civil dates (IST) of the sunrises bounding or containing the interval. */
  dates: string[];
};

function tithiInterval(number: number, near: Date): { start: Date; end: Date } | null {
  const start = SearchMoonPhase(((number - 1) * 12) % 360, new Date(near.getTime() - 2 * DAY_MS), 4);
  if (!start) return null;
  const end = SearchMoonPhase((number * 12) % 360, start.date, 3);
  return end ? { start: start.date, end: end.date } : null;
}

/** Tithis that touch no sunrise (kshaya) or two sunrises (vriddhi) for one city over `days` days. */
export function skippedAndRepeatedTithis(cityId = REFERENCE_CITY.id, days = 365, from = new Date()): SkipOrRepeat[] {
  const first = indiaMidnight(from).getTime();
  const dates = Array.from({ length: days + 1 }, (_, i) => getIndiaDate(new Date(first + i * DAY_MS + 6 * 3_600_000)));
  const series = dates.map(date => ({ date, sunrise: sunriseOn(date, cityId) }));
  const out: SkipOrRepeat[] = [];

  for (let i = 0; i < series.length - 1; i++) {
    const a = series[i];
    const b = series[i + 1];
    if (!a.sunrise || !b.sunrise) continue;
    const na = Math.floor(MoonPhase(a.sunrise) / 12) + 1;
    const nb = Math.floor(MoonPhase(b.sunrise) / 12) + 1;
    const step = (nb - na + 30) % 30;
    if (step === 0) {
      const span = tithiInterval(na, a.sunrise);
      if (span) out.push({ type: 'vriddhi', tithi: na, ...span, dates: [a.date, b.date] });
    } else if (step === 2) {
      const skipped = (na % 30) + 1;
      const span = tithiInterval(skipped, a.sunrise);
      if (span) out.push({ type: 'kshaya', tithi: skipped, ...span, dates: [a.date, b.date] });
    }
  }
  return out;
}

export type TithiLengthStats = {
  count: number;
  shortest: { hours: number; tithi: number; start: Date };
  longest: { hours: number; tithi: number; start: Date };
};

/** Length of every tithi that starts within the window, measured between 12-degree boundaries. */
export function tithiLengthStats(days = 365, from = new Date()): TithiLengthStats {
  const windowStart = indiaMidnight(from);
  const windowEnd = windowStart.getTime() + days * DAY_MS;
  const firstNew = SearchMoonPhase(0, windowStart, 40)!;
  let boundary = firstNew.date;
  let number = 1; // the tithi that starts at a new Moon is Shukla Pratipada
  let count = 0;
  let shortest = { hours: Infinity, tithi: 0, start: boundary };
  let longest = { hours: 0, tithi: 0, start: boundary };
  for (let guard = 0; guard < 420 && boundary.getTime() < windowEnd; guard++) {
    const next = SearchMoonPhase((number * 12) % 360, boundary, 3);
    if (!next) break;
    const hours = (next.date.getTime() - boundary.getTime()) / 3_600_000;
    count++;
    if (hours < shortest.hours) shortest = { hours, tithi: number, start: boundary };
    if (hours > longest.hours) longest = { hours, tithi: number, start: boundary };
    boundary = next.date;
    number = (number % 30) + 1;
  }
  return { count, shortest, longest };
}

// ───────────────────────── Hindi formatting (IST) ─────────────────────────

const dateFmt = new Intl.DateTimeFormat('hi-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('hi-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });

export function fmtDateTime(value: Date): string {
  return `${dateFmt.format(value)}, ${timeFmt.format(value)} IST`;
}

export function fmtCivilDate(date: string): string {
  return dateFmt.format(new Date(`${date}T12:00:00+05:30`));
}

export function fmtGeneratedDate(from = new Date()): string {
  return new Intl.DateTimeFormat('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }).format(from);
}

export function fmtHours(hours: number): string {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  return minutes === 60 ? `${whole + 1} घंटे 0 मिनट` : `${whole} घंटे ${minutes} मिनट`;
}
