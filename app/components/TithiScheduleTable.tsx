import type { TithiInterval, TithiKind } from '../lib/tithi-schedule';
import { REFERENCE_CITY, fmtCivilDate, fmtDateTime } from '../lib/tithi-schedule';

const KIND_LABEL: Record<TithiKind, string> = {
  ekadashi: 'एकादशी',
  purnima: 'पूर्णिमा',
  amavasya: 'अमावस्या',
};

function shortDate(date: string): string {
  return new Intl.DateTimeFormat('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })
    .format(new Date(`${date}T12:00:00+05:30`));
}

function referenceCell(interval: TithiInterval) {
  const days = interval.referenceDays;
  if (days.length === 0) return <span>कोई सूर्योदय नहीं</span>;
  return <strong>{days.map(fmtCivilDate).join(' और ')}</strong>;
}

function noteCell(interval: TithiInterval, name: string) {
  const notes: string[] = [];
  if (interval.referenceDays.length === 0) {
    notes.push(`नई दिल्ली में किसी सूर्योदय पर ${name} नहीं मिलती (तिथि-क्षय की स्थिति)।`);
  } else if (interval.referenceDays.length > 1) {
    notes.push(`नई दिल्ली में दो सूर्योदय पर ${name} मिलती है (तिथि-वृद्धि की स्थिति)।`);
  }
  if (interval.differingCities.length > 0) {
    const parts = interval.differingCities.map(city =>
      `${city.cityName}: ${city.days.length ? city.days.map(shortDate).join(' और ') : 'कोई सूर्योदय नहीं'}`);
    notes.push(`इन नगरों में सूर्योदय-दिन अलग: ${parts.join('; ')}।`);
  } else {
    notes.push('सभी 12 नगरों में सूर्योदय-दिन समान।');
  }
  return notes.map(text => <p key={text} style={{ margin: 0 }}>{text}</p>);
}

/** Counts used in the summary sentence above each table. */
export function scheduleSummary(intervals: TithiInterval[]) {
  return {
    total: intervals.length,
    twoSunrises: intervals.filter(i => i.referenceDays.length > 1).length,
    noSunrise: intervals.filter(i => i.referenceDays.length === 0).length,
    cityDiffers: intervals.filter(i => i.differingCities.length > 0).length,
  };
}

export function ScheduleSummary({ intervals }: { intervals: TithiInterval[] }) {
  const { twoSunrises, noSunrise, cityDiffers } = scheduleSummary(intervals);
  return (
    <p className="art-p">
      इस सूची की गिनती: नई दिल्ली के दो सूर्योदयों को छूने वाले अंतराल <strong>{twoSunrises}</strong>;
      नई दिल्ली का कोई सूर्योदय न छूने वाले अंतराल <strong>{noSunrise}</strong>;
      किसी अन्य नगर में सूर्योदय-दिन अलग होने वाले अंतराल <strong>{cityDiffers}</strong>।
      इन्हीं स्थितियों में स्थानीय पंचांग देखना सबसे ज़रूरी हो जाता है।
    </p>
  );
}

export default function TithiScheduleTable({ kind, intervals, endLabel }: {
  kind: TithiKind;
  intervals: TithiInterval[];
  /** Header for the interval-end column, e.g. to say it is also the exact full-Moon instant. */
  endLabel?: string;
}) {
  const name = KIND_LABEL[kind];
  return (
    <div className="tbl-wrap" role="region" aria-label={`${name} तिथि-अंतराल की तालिका, क्षैतिज स्क्रॉल योग्य`} tabIndex={0}>
      <table className="tbl tbl-wide">
        <caption className="tbl-caption">
          {name} तिथि के अंतराल — IST, सूर्योदय-आधार: {REFERENCE_CITY.name}। समय अनुमानित हैं।
        </caption>
        <thead>
          <tr>
            <th scope="col">पक्ष</th>
            <th scope="col">तिथि आरंभ (IST)</th>
            <th scope="col">{endLabel ?? 'तिथि समाप्त (IST)'}</th>
            <th scope="col">{REFERENCE_CITY.name} में सूर्योदय पर {name}</th>
            <th scope="col">टिप्पणी</th>
          </tr>
        </thead>
        <tbody>
          {intervals.map(interval => (
            <tr key={`${interval.paksha}-${interval.start.toISOString()}`}>
              <td>{kind === 'ekadashi' ? `${interval.paksha} पक्ष` : interval.paksha === 'शुक्ल' ? 'शुक्ल पक्ष (अंतिम तिथि)' : 'कृष्ण पक्ष (अंतिम तिथि)'}</td>
              <td>{fmtDateTime(interval.start)}</td>
              <td>{fmtDateTime(interval.end)}</td>
              <td>{referenceCell(interval)}</td>
              <td>{noteCell(interval, name)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
