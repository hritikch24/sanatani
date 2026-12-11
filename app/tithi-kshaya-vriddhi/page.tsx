import Link from 'next/link';
import LunarGuide, { lunarMetadata, LUNAR_SOURCES, type GuideSection } from '../components/LunarGuide';
import {
  REFERENCE_CITY, fmtCivilDate, fmtDateTime, fmtGeneratedDate, fmtHours,
  skippedAndRepeatedTithis, tithiLabel, tithiLengthStats,
} from '../lib/tithi-schedule';

// Computed from the current date; regenerate at most every six hours.
export const revalidate = 21600;

export const metadata = lunarMetadata({
  hold: true,
  path: '/tithi-kshaya-vriddhi',
  title: 'तिथि क्षय और वृद्धि क्या है? अगले 12 महीनों के उदाहरण | सनातन परिवार',
  description: 'तिथि क्षय-वृद्धि का अर्थ, तिथि की अवधि 20 से 27 घंटे क्यों बदलती है, और नई दिल्ली के सूर्योदय पर अगले 12 महीनों में कौन-सी तिथि छूटती या दोहराई जाती है।',
  imageAlt: 'सनातन परिवार — तिथि क्षय और वृद्धि की गणना',
});

const faq = [
  { q: 'तिथि क्षय का अर्थ क्या है?', a: 'इस पृष्ठ में क्षय का अर्थ वह तिथि है जो किसी स्थानीय सूर्योदय पर नहीं मिलती, यानी दो लगातार सूर्योदयों के बीच ही शुरू और समाप्त हो जाती है। खगोलीय अंतराल फिर भी आता है; केवल सूर्योदय के आधार पर बने दिन-क्रम में उसका नाम नहीं आता।' },
  { q: 'तिथि वृद्धि का अर्थ क्या है?', a: 'जब एक ही तिथि लगातार दो सूर्योदयों पर चल रही हो, तो सूर्योदय-आधारित दिन-क्रम में वही नाम दो दिन दोहराया जाता है। इसे वृद्धि कहते हैं। तालिका में ऐसे अंतराल का आरंभ पहले सूर्योदय से पहले और अंत दूसरे सूर्योदय के बाद दिखेगा।' },
  { q: 'क्या क्षय या वृद्धि वाली तिथि में कार्य करना वर्जित है?', a: 'यह पृष्ठ ऐसा कोई नियम नहीं देता। मुहूर्त और व्रत-निर्णय की परंपराएँ क्षय और वृद्धि को अलग-अलग तरह से देखती हैं। इस सूची का काम केवल यह दिखाना है कि सूर्योदय-आधारित गणना में ऐसी स्थिति कब बनती है। निर्णय के लिए अपनी परंपरा का प्रकाशित पंचांग देखें।' },
  { q: 'मेरे नगर में सूची अलग क्यों हो सकती है?', a: 'सूर्योदय हर नगर में अलग समय पर होता है। यदि कोई तिथि सूर्योदय के पास समाप्त या शुरू हो रही है, तो एक नगर में वह सूर्योदय को छू सकती है और दूसरे में नहीं। यह सूची केवल नई दिल्ली के सूर्योदय पर बनी है।' },
];

export default function TithiKshayaVriddhiPage() {
  const rows = skippedAndRepeatedTithis();
  const stats = tithiLengthStats();
  const kshaya = rows.filter(r => r.type === 'kshaya');
  const vriddhi = rows.filter(r => r.type === 'vriddhi');
  const generated = fmtGeneratedDate();

  const sections: GuideSection[] = [
    {
      id: 'meaning', title: 'क्षय और वृद्धि क्यों होती है',
      content: <>
        <p className="art-p">सूर्योदय-आधारित दिन में एक नागरिक दिन के लगभग 24 घंटे होते हैं, पर तिथि का अंतराल चंद्रमा की बदलती गति के कारण छोटा-बड़ा होता है।
          इस गणना में अगले 12 महीनों के {stats.count} तिथि-अंतरालों में सबसे छोटा अंतराल <strong>{fmtHours(stats.shortest.hours)}</strong> का है
          ({tithiLabel(stats.shortest.tithi).full}, {fmtDateTime(stats.shortest.start)} से) और सबसे लंबा <strong>{fmtHours(stats.longest.hours)}</strong> का
          ({tithiLabel(stats.longest.tithi).full}, {fmtDateTime(stats.longest.start)} से)।</p>
        <div className="art-grid two">
          <div className="art-card"><h3>क्षय</h3><p>अंतराल इतना छोटा या ऐसे समय पर है कि दो लगातार सूर्योदयों के बीच ही शुरू और समाप्त हो जाता है। उस तिथि का नाम किसी सूर्योदय पर नहीं मिलता।</p></div>
          <div className="art-card"><h3>वृद्धि</h3><p>अंतराल इतना लंबा या ऐसे समय पर है कि दो लगातार सूर्योदय उसके भीतर आ जाते हैं। वही तिथि दो दिन के सूर्योदय पर मिलती है।</p></div>
        </div>
        <p className="art-p">तिथि की परिभाषा और 12° का नियम <Link href="/tithi">तिथि मार्गदर्शक</Link> में है। यहाँ उसी नियम का गणित अगले 12 महीनों पर लगाकर उदाहरण निकाले गए हैं।</p>
      </>,
    },
    {
      id: 'list', title: 'अगले 12 महीनों में क्षय और वृद्धि की स्थितियाँ',
      content: <>
        <p className="art-p">{generated} की गणना से, {REFERENCE_CITY.name} के सूर्योदय के आधार पर अगले 12 महीनों में <strong>{kshaya.length} क्षय</strong> और <strong>{vriddhi.length} वृद्धि</strong> की स्थितियाँ मिलती हैं।
          समय IST में हैं और अनुमानित हैं। “सूर्योदय की तारीखें” स्तंभ में क्षय के लिए वे दो लगातार सूर्योदय हैं जिनके बीच तिथि आती-जाती है, और वृद्धि के लिए वे दो सूर्योदय हैं जिन पर वही तिथि मिलती है।</p>
        <div className="tbl-wrap" role="region" aria-label="तिथि क्षय और वृद्धि की तालिका, क्षैतिज स्क्रॉल योग्य" tabIndex={0}>
          <table className="tbl tbl-wide">
            <caption className="tbl-caption">सूर्योदय-आधार: {REFERENCE_CITY.name}। समय IST में, अनुमानित।</caption>
            <thead>
              <tr>
                <th scope="col">स्थिति</th>
                <th scope="col">तिथि</th>
                <th scope="col">तिथि आरंभ (IST)</th>
                <th scope="col">तिथि समाप्त (IST)</th>
                <th scope="col">सूर्योदय की तारीखें</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={`${row.type}-${row.start.toISOString()}`}>
                  <td><strong>{row.type === 'kshaya' ? 'क्षय' : 'वृद्धि'}</strong></td>
                  <td>{tithiLabel(row.tithi).full}</td>
                  <td>{fmtDateTime(row.start)}</td>
                  <td>{fmtDateTime(row.end)}</td>
                  <td>{row.dates.map(fmtCivilDate).join(' और ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="art-p">यह तालिका किसी तिथि को शुभ या अशुभ नहीं ठहराती। क्षय या वृद्धि वाली तिथि पर मुहूर्त या व्रत के नियम परंपरा-विशेष हैं।
          एकादशी, पूर्णिमा और अमावस्या की पूरी सूचियाँ <Link href="/ekadashi-kab-hai">एकादशी</Link>, <Link href="/purnima-kab-hai">पूर्णिमा</Link> और <Link href="/amavasya-kab-hai">अमावस्या</Link> पृष्ठों पर हैं, और उनमें भी यही स्थितियाँ टिप्पणी में चिह्नित हैं।</p>
      </>,
    },
    {
      id: 'limits', title: 'इस सूची की सीमाएँ',
      content: <>
        <ul className="art-ul">
          <li>सूर्योदय केवल {REFERENCE_CITY.name} के निर्देशांक पर, समुद्र-तल की ऊँचाई मानकर निकाला गया है। अन्य नगर में कोई तिथि सूर्योदय के पास हो तो स्थिति बदल सकती है।</li>
          <li>कुछ पंचांग या परंपराएँ तिथि को सूर्योदय के बजाय किसी अन्य काल (जैसे मध्याह्न, प्रदोष या निशीथ) से जाँचती हैं। उनके लिए इस सूची का क्षय या वृद्धि वही नहीं होगा।</li>
          <li>तिथि-सीमाएँ astronomy-engine पुस्तकालय की गणना हैं। 12 दिसंबर 2026 को 2027 की नई दिल्ली-सूची के कई एकादशी, पूर्णिमा और अमावस्या अंतरालों की तुलना Drik Panchang के सार्वजनिक पृष्ठों से करने पर आरंभ-अंत समयों में 1 से 2 मिनट का अंतर दिखा। यह नमूना-तुलना है, त्रुटि-सीमा नहीं।</li>
          <li>इसमें मास का नाम, अधिक मास या क्षय-मास, व्रत-दिन और मुहूर्त शामिल नहीं हैं।</li>
        </ul>
        <p className="art-p">किसी भी दिन की तिथि का समाप्ति-समय <Link href="/panchang">पंचांग</Link> में, और पूरे महीने का क्रम <Link href="/hindu-calendar">हिंदू कैलेंडर</Link> में नगर चुनकर देखा जा सकता है।</p>
      </>,
    },
  ];

  return (
    <LunarGuide
      path="/tithi-kshaya-vriddhi" label="तिथि क्षय और वृद्धि" title="तिथि क्षय और वृद्धि: अगले 12 महीनों के उदाहरण" symbol="◐"
      intro="कौन-सी तिथि किसी सूर्योदय पर नहीं मिलती और कौन-सी लगातार दो सूर्योदयों पर, यह नई दिल्ली के सूर्योदय के आधार पर अगले 12 महीनों के लिए गणना से बनी सूची है, अर्थ और सीमाओं के साथ।"
      takeaway="क्षय और वृद्धि सूर्योदय-आधारित दिन-क्रम की स्थितियाँ हैं; वे किसी तिथि को शुभ या अशुभ नहीं बनातीं।"
      article={{ description: 'तिथि क्षय और वृद्धि का अर्थ, तिथि की अवधि का परिसर और नई दिल्ली के सूर्योदय पर अगले 12 महीनों की गणना।', section: 'चंद्र कैलेंडर', published: '2026-12-12', modified: '2026-12-12' }}
      sourcesChecked={{ iso: '2026-12-12', label: '12 दिसंबर 2026' }}
      sections={sections} faq={faq}
      sources={[LUNAR_SOURCES.timings, LUNAR_SOURCES.astronomy, LUNAR_SOURCES.pac, LUNAR_SOURCES.ekadashi]}
    />
  );
}
