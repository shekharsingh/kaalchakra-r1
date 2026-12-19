/* KaalChakra for rabbit r1 — panchang, festivals and holidays.
 * Line-for-line port of core/Panchang.kt and core/HolidayCalendar.kt (KaalChakra 1.6.0, Android).
 * Dates are ISO strings "YYYY-MM-DD"; day arithmetic uses epoch days (no time zones involved). */
'use strict';
(function (G) {
  const PI = Math.PI, D2R = PI / 180;
  const norm = x => { const r = x % 360; return r < 0 ? r + 360 : r; };
  const sind = x => Math.sin(x * D2R), cosd = x => Math.cos(x * D2R);
  const pad = n => String(n).padStart(2, '0');

  // ---- epoch-day helpers (proleptic Gregorian, same as java.time.LocalDate)
  function epochDay(s) { const [y, m, d] = s.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); }
  function fromEpoch(n) { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  const plus = (s, n) => fromEpoch(epochDay(s) + n);
  const ymd = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);

  const Astro = {
    jd0: s => epochDay(s) + 2440587.5,
    deltaT(jdUT) {
      const y = 2000 + (jdUT - 2451545.0) / 365.25, t = y - 2000;
      const sec = (y >= 2005 && y <= 2050) ? 62.92 + 0.32217 * t + 0.005589 * t * t : 69.0;
      return sec / 86400;
    },
    centuries: jdTT => (jdTT - 2451545.0) / 36525.0,
    sunLongitude(jdTT) {
      const t = this.centuries(jdTT);
      const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
      const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;
      const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * sind(m) + (0.019993 - 0.000101 * t) * sind(2 * m) + 0.000289 * sind(3 * m);
      const omega = 125.04 - 1934.136 * t;
      return norm(l0 + c - 0.00569 - 0.00478 * sind(omega));
    },
    MOON: [
      0, 0, 1, 0, 6288774, 2, 0, -1, 0, 1274027, 2, 0, 0, 0, 658314, 0, 0, 2, 0, 213618,
      0, 1, 0, 0, -185116, 0, 0, 0, 2, -114332, 2, 0, -2, 0, 58793, 2, -1, -1, 0, 57066,
      2, 0, 1, 0, 53322, 2, -1, 0, 0, 45758, 0, 1, -1, 0, -40923, 1, 0, 0, 0, -34720,
      0, 1, 1, 0, -30383, 2, 0, 0, -2, 15327, 0, 0, 1, 2, -12528, 0, 0, 1, -2, 10980,
      4, 0, -1, 0, 10675, 0, 0, 3, 0, 10034, 4, 0, -2, 0, 8548, 2, 1, -1, 0, -7888,
      2, 1, 0, 0, -6766, 1, 0, -1, 0, -5163, 1, 1, 0, 0, 4987, 2, -1, 1, 0, 4036,
      2, 0, 2, 0, 3994, 4, 0, 0, 0, 3861, 2, 0, -3, 0, 3665, 0, 1, -2, 0, -2689,
      2, 0, -1, 2, -2602, 2, -1, -2, 0, 2390, 1, 0, 1, 0, -2348, 2, -2, 0, 0, 2236,
      0, 1, 2, 0, -2120, 0, 2, 0, 0, -2069, 2, -2, -1, 0, 2048, 2, 0, 1, -2, -1773,
      2, 0, 0, 2, -1595, 4, -1, -1, 0, 1215, 0, 0, 2, 2, -1110, 3, 0, -1, 0, -892,
      2, 1, 1, 0, -810, 4, -1, -2, 0, 759, 0, 2, -1, 0, -713, 2, 2, -1, 0, -700,
      2, 1, -2, 0, 691, 2, -1, 0, -2, 596, 4, 0, 1, 0, 549, 0, 0, 4, 0, 537,
      4, -1, 0, 0, 520, 1, 0, -2, 0, -487, 2, 1, 0, -2, -399, 0, 0, 2, -2, -381,
      1, 1, 1, 0, 351, 3, 0, -2, 0, -340, 4, 0, -3, 0, 330, 2, -1, 2, 0, 327,
      0, 2, 1, 0, -323, 1, 1, -1, 0, 299, 2, 0, 3, 0, 294],
    moonLongitude(jdTT) {
      const t = this.centuries(jdTT), t2 = t * t, t3 = t2 * t, t4 = t3 * t;
      const lp = 218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841.0 - t4 / 65194000.0;
      const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868.0 - t4 / 113065000.0;
      const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t2 + t3 / 24490000.0;
      const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699.0 - t4 / 14712000.0;
      const f = 93.2720950 + 483202.0175233 * t - 0.0036539 * t2 - t3 / 3526000.0 + t4 / 863310000.0;
      const e = 1 - 0.002516 * t - 0.0000074 * t2;
      let sum = 0; const T = this.MOON;
      for (let i = 0; i < T.length; i += 5) {
        const cm = T[i + 1]; let coef = T[i + 4];
        if (Math.abs(cm) === 1) coef *= e; else if (Math.abs(cm) === 2) coef *= e * e;
        sum += coef * sind(T[i] * d + cm * m + T[i + 2] * mp + T[i + 3] * f);
      }
      const a1 = 119.75 + 131.849 * t, a2 = 53.09 + 479264.290 * t;
      sum += 3958 * sind(a1) + 1962 * sind(lp - f) + 318 * sind(a2);
      return norm(lp + sum / 1000000.0);
    },
    elongation(jdUT) { const tt = jdUT + this.deltaT(jdUT); return norm(this.moonLongitude(tt) - this.sunLongitude(tt)); },
    ayanamsa: jdUT => 23.85306 + 1.39722 * ((jdUT - 2451545.0) / 36525.0),
    siderealSun(jdUT) { return norm(this.sunLongitude(jdUT + this.deltaT(jdUT)) - this.ayanamsa(jdUT)); },
    sunriseSunset(date, lat, lon, tz) {
      const base = this.jd0(date) - tz / 24;
      const ev = rise => {
        let t = base + 0.5 + (rise ? -0.25 : 0.25);
        for (let k = 0; k < 3; k++) {
          const tt = t + this.deltaT(t), c = this.centuries(tt), lam = this.sunLongitude(tt);
          const eps = 23.439291 - 0.0130042 * c;
          const alpha = norm(Math.atan2(cosd(eps) * sind(lam), cosd(lam)) / D2R);
          const delta = Math.asin(sind(eps) * sind(lam)) / D2R;
          const l0 = norm(280.46646 + 36000.76983 * c);
          let eot = l0 - 0.0057183 - alpha;
          eot = ((eot + 180) % 360 + 360) % 360 - 180;
          const cosH = (sind(-0.833) - sind(lat) * sind(delta)) / (cosd(lat) * cosd(delta));
          const h = Math.acos(Math.max(-1, Math.min(1, cosH))) / D2R;
          const transit = this.jd0(date) + (720 - 4 * lon - 4 * eot) / 1440;
          t = transit + (rise ? -h : h) / 360;
        }
        return t;
      };
      return [ev(true), ev(false)];
    },
    nextElongation(from, target) {
      let t = from;
      const diff = norm(target - this.elongation(t));
      t += diff / 12.19;
      for (let k = 0; k < 8; k++) {
        const e = this.elongation(t);
        let d = target - e; d = ((d + 180) % 360 + 360) % 360 - 180;
        t += d / 12.19;
        if (Math.abs(d) < 1e-6) return t;
      }
      return t;
    }
  };

  const MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
  const MONTHS_HI = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
  const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'];
  const TITHIS_HI = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा'];
  const tithiName = t => t === 30 ? 'Amavasya' : TITHIS[(t - 1) % 15];
  const tithiNameHi = t => t === 30 ? 'अमावस्या' : TITHIS_HI[(t - 1) % 15];
  const paksha = t => t <= 15 ? 'Shukla' : 'Krishna';
  const pakshaHi = t => t <= 15 ? 'शुक्ल' : 'कृष्ण';

  function Panchang(lat = 25.3176, lon = 82.9739, tz = 5.5) {
    const years = new Map();
    const self = this;
    function localTime(jdUT) {
      const local = jdUT + tz / 24 + 0.5, dayNo = Math.floor(local);
      const date = fromEpoch(dayNo - 2440588);
      let secs = Math.round((local - dayNo) * 86400); if (secs >= 86400) secs = 86399;
      return [date, pad(Math.floor(secs / 3600)) + ':' + pad(Math.floor(secs % 3600 / 60))];
    }
    function newMoons(y) {
      const out = []; let t = Astro.jd0(ymd(y - 1, 11, 1)); const end = Astro.jd0(ymd(y + 1, 3, 1));
      t = Astro.nextElongation(t, 360);
      while (t < end) { out.push(t); t = Astro.nextElongation(t + 25, 360); }
      return out;
    }
    const rashi = jd => Math.floor(Astro.siderealSun(jd) / 30);
    function monthAt(jd, nms) {
      let i = -1; for (let k = 0; k < nms.length; k++) if (nms[k] <= jd) i = k;
      if (i < 0 || i >= nms.length - 1) i = Math.max(0, Math.min(i, nms.length - 2));
      const r0 = rashi(nms[i]), r1 = rashi(nms[i + 1]);
      return [(r0 + 1) % 12, r0 === r1];
    }
    function computeDay(date, nms) {
      const [rise, set] = Astro.sunriseSunset(date, lat, lon, tz);
      const tithi = Math.floor(Astro.elongation(rise) / 12) + 1;
      const end = Astro.nextElongation(rise, (tithi * 12) % 360);
      const [endDate, endTime] = localTime(end);
      const [m, adhik] = monthAt(rise, nms);
      let pm, padhik;
      if (tithi <= 15) { pm = m; padhik = adhik; } else {
        const next = nms.find(x => x > rise);
        if (next !== undefined) [pm, padhik] = monthAt(next + 1, nms); else { pm = (m + 1) % 12; padhik = false; }
      }
      const yr = +date.slice(0, 4), mo = +date.slice(5, 7);
      const vs = yr + ((m >= 0 && m <= 8) || (m >= 9 && mo >= 6) ? 57 : 56);
      return { date, tithi, tithiEnd: endTime, tithiEndDate: endDate, amantaMonth: m, adhik, purnimantaMonth: pm, purnimantaAdhik: padhik,
        vikramSamvat: vs, sunrise: localTime(rise)[1], sunset: localTime(set)[1] };
    }
    function year(y) {
      if (!years.has(y)) {
        const nms = newMoons(y), days = new Map();
        for (let d = ymd(y, 1, 1); +d.slice(0, 4) === y; d = plus(d, 1)) days.set(d, computeDay(d, nms));
        const yd = { days, holidays: null, nms };
        years.set(y, yd);
        yd.holidays = computeHolidays(y, self, [...days.values()]);
      }
      return years.get(y);
    }
    this.yearDays = y => year(y).days;
    this.day = date => year(+date.slice(0, 4)).days.get(date);
    this.holidays = y => year(y).holidays;
    this.holidaysOn = date => this.holidays(+date.slice(0, 4)).filter(h => h.date === date);
    this.holidaysIn = (y, m) => this.holidays(y).filter(h => +h.date.slice(5, 7) === m);
    this.elongationAt = (date, part) => {
      const [rise, set] = Astro.sunriseSunset(date, lat, lon, tz), len = set - rise;
      const t = part <= 1 ? rise + len * part : set + (part - 1) * (1 - len);
      return Astro.elongation(t);
    };
    this.tithiAt = (date, part) => Math.floor(this.elongationAt(date, part) / 12) + 1;
    this.tithiDayFraction = (date, tithi) => {
      const [rise, set] = Astro.sunriseSunset(date, lat, lon, tz);
      if (Math.floor(Astro.elongation(rise) / 12) + 1 !== tithi) return 0;
      const end = Astro.nextElongation(rise, (tithi * 12) % 360);
      return Math.max(0, Math.min(1, (end - rise) / (set - rise)));
    };
    this.sankranti = (y, ri) => {
      const target = ri * 30;
      for (let d = ymd(y, 1, 1); +d.slice(0, 4) === y; d = plus(d, 1)) {
        const a = Astro.siderealSun(Astro.sunriseSunset(d, lat, lon, tz)[0]);
        const b = Astro.siderealSun(Astro.sunriseSunset(plus(d, 1), lat, lon, tz)[0]);
        const crosses = target === 0 ? (a > 300 && b < 60) : (a < target && b >= target);
        if (crosses) return d;
      }
      return null;
    };
  }

  // ------------------------------------------------------------------ HolidayCalendar
  const UDAYA = 0, MADHYAHNA = 0.5, APARAHNA = 0.7, PRADOSH = 1.1, NISHITA = 1.5;
  const [CHAITRA, VAISHAKHA, JYESHTHA, ASHADHA, SHRAVANA, BHADRAPADA, ASHWIN, KARTIKA, MARGASHIRSHA, PAUSHA, MAGHA, PHALGUNA] = [0,1,2,3,4,5,6,7,8,9,10,11];
  const K = { NATIONAL: 0, FESTIVAL: 1, VRAT: 2, OTHER: 3 };
  const R = (month, tithi, part, name, hindi, kind = K.FESTIVAL, gazetted = false) => ({ month, tithi, part, name, hindi, kind, gazetted });
  const RULES = [
    R(CHAITRA, 1, UDAYA, 'Chaitra Navratri begins · Hindu New Year (Vikram Samvat)', 'चैत्र नवरात्र आरम्भ · नव संवत्सर'),
    R(CHAITRA, 9, MADHYAHNA, 'Ram Navami', 'श्रीराम नवमी', K.FESTIVAL, true),
    R(CHAITRA, 13, UDAYA, 'Mahavir Jayanti', 'महावीर जयन्ती', K.FESTIVAL, true),
    R(CHAITRA, 15, UDAYA, 'Hanuman Jayanti', 'हनुमान जयन्ती'),
    R(VAISHAKHA, 3, UDAYA, 'Akshaya Tritiya', 'अक्षय तृतीया'),
    R(VAISHAKHA, 15, UDAYA, 'Buddha Purnima', 'बुद्ध पूर्णिमा', K.FESTIVAL, true),
    R(JYESHTHA, 10, UDAYA, 'Ganga Dussehra', 'गंगा दशहरा'),
    R(JYESHTHA, 15, UDAYA, 'Vat Purnima', 'वट पूर्णिमा', K.VRAT),
    R(JYESHTHA, 30, UDAYA, 'Vat Savitri Vrat', 'वट सावित्री व्रत', K.VRAT),
    R(ASHADHA, 2, UDAYA, 'Jagannath Rath Yatra', 'जगन्नाथ रथयात्रा'),
    R(ASHADHA, 15, UDAYA, 'Guru Purnima', 'गुरु पूर्णिमा'),
    R(SHRAVANA, 3, UDAYA, 'Hariyali Teej', 'हरियाली तीज'),
    R(SHRAVANA, 5, UDAYA, 'Nag Panchami', 'नाग पंचमी'),
    R(SHRAVANA, 15, UDAYA, 'Raksha Bandhan', 'रक्षाबन्धन'),
    R(SHRAVANA, 23, NISHITA, 'Krishna Janmashtami', 'श्रीकृष्ण जन्माष्टमी', K.FESTIVAL, true),
    R(BHADRAPADA, 3, UDAYA, 'Hartalika Teej', 'हरतालिका तीज'),
    R(BHADRAPADA, 4, MADHYAHNA, 'Ganesh Chaturthi', 'गणेश चतुर्थी'),
    R(BHADRAPADA, 5, MADHYAHNA, 'Rishi Panchami', 'ऋषि पंचमी'),
    R(BHADRAPADA, 14, UDAYA, 'Anant Chaturdashi', 'अनन्त चतुर्दशी'),
    R(BHADRAPADA, 16, UDAYA, 'Pitru Paksha begins', 'पितृ पक्ष आरम्भ'),
    R(BHADRAPADA, 23, UDAYA, 'Jivitputrika (Jitiya) Vrat', 'जीवित्पुत्रिका व्रत', K.VRAT),
    R(BHADRAPADA, 30, APARAHNA, 'Sarva Pitru Amavasya (Mahalaya)', 'सर्वपितृ अमावस्या'),
    R(ASHWIN, 1, UDAYA, 'Sharad Navratri begins · Kalash Sthapana', 'शारदीय नवरात्र आरम्भ'),
    R(ASHWIN, 8, UDAYA, 'Durga Ashtami', 'दुर्गा अष्टमी'),
    R(ASHWIN, 9, UDAYA, 'Maha Navami', 'महानवमी'),
    R(ASHWIN, 10, APARAHNA, 'Vijayadashami (Dussehra)', 'विजयादशमी (दशहरा)', K.FESTIVAL, true),
    R(ASHWIN, 15, PRADOSH, 'Sharad Purnima', 'शरद पूर्णिमा'),
    R(ASHWIN, 19, PRADOSH, 'Karwa Chauth', 'करवा चौथ', K.VRAT),
    R(ASHWIN, 23, PRADOSH, 'Ahoi Ashtami', 'अहोई अष्टमी', K.VRAT),
    R(ASHWIN, 28, PRADOSH, 'Dhanteras', 'धनतेरस'),
    R(ASHWIN, 29, UDAYA, 'Narak Chaturdashi · Choti Diwali', 'नरक चतुर्दशी'),
    R(ASHWIN, 30, PRADOSH, 'Diwali · Lakshmi Puja', 'दीपावली · लक्ष्मी पूजन', K.FESTIVAL, true),
    R(KARTIKA, 1, UDAYA, 'Govardhan Puja · Annakut', 'गोवर्धन पूजा · अन्नकूट'),
    R(KARTIKA, 2, UDAYA, 'Bhai Dooj · Yama Dwitiya', 'भैया दूज · यम द्वितीया'),
    R(KARTIKA, 6, UDAYA, 'Chhath Puja (evening arghya)', 'छठ पूजा (सन्ध्या अर्घ्य)'),
    R(KARTIKA, 15, UDAYA, 'Kartik Purnima · Dev Deepawali · Guru Nanak Jayanti', 'कार्तिक पूर्णिमा · देव दीपावली · गुरु नानक जयन्ती', K.FESTIVAL, true),
    R(MARGASHIRSHA, 5, UDAYA, 'Vivah Panchami', 'विवाह पंचमी'),
    R(MARGASHIRSHA, 11, UDAYA, 'Gita Jayanti', 'गीता जयन्ती'),
    R(MAGHA, 5, UDAYA, 'Vasant Panchami · Saraswati Puja', 'वसन्त पंचमी · सरस्वती पूजा'),
    R(MAGHA, 7, UDAYA, 'Ratha Saptami', 'रथ सप्तमी'),
    R(MAGHA, 15, UDAYA, 'Magh Purnima', 'माघ पूर्णिमा'),
    R(MAGHA, 29, NISHITA, 'Maha Shivratri', 'महाशिवरात्रि'),
    R(PHALGUNA, 15, PRADOSH, 'Holika Dahan', 'होलिका दहन')
  ];
  const EKADASHI = [['Kamada', 'Varuthini'], ['Mohini', 'Apara'], ['Nirjala', 'Yogini'], ['Devshayani', 'Kamika'], ['Shravana Putrada', 'Aja'], ['Parivartini', 'Indira'], ['Papankusha', 'Rama'],
    ['Devutthana (Dev Uthani)', 'Utpanna'], ['Mokshada', 'Saphala'], ['Pausha Putrada', 'Shattila'], ['Jaya', 'Vijaya'], ['Amalaki', 'Papmochani']];
  const EKADASHI_HI = [['कामदा', 'वरूथिनी'], ['मोहिनी', 'अपरा'], ['निर्जला', 'योगिनी'], ['देवशयनी', 'कामिका'], ['श्रावण पुत्रदा', 'अजा'], ['परिवर्तिनी', 'इन्दिरा'], ['पापांकुशा', 'रमा'],
    ['देवोत्थान (देव उठनी)', 'उत्पन्ना'], ['मोक्षदा', 'सफला'], ['पौष पुत्रदा', 'षट्तिला'], ['जया', 'विजया'], ['आमलकी', 'पापमोचनी']];
  const ISLAMIC_NOTIFIED = { 2026: [['2026-03-21', 0], ['2026-05-27', 1], ['2026-06-26', 2], ['2026-08-26', 3]], 2027: [['2027-03-10', 0], ['2027-05-17', 1], ['2027-06-16', 2], ['2027-08-15', 3]] };
  const ISLAMIC_NAMES = [['Id-ul-Fitr', 'ईद-उल-फ़ितर', 10, 1], ['Id-ul-Zuha (Bakrid)', 'ईद-उल-ज़ुहा (बकरीद)', 12, 10], ['Muharram (Ashura)', 'मुहर्रम', 1, 10], ['Milad-un-Nabi', 'मिलाद-उन-नबी', 3, 12]];
  const H = (date, name, hindi, kind, note = '', gazetted = false) => ({ date, name, hindi, kind, note, gazetted });

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return ymd(y, Math.floor((h + l - 7 * m + 114) / 31), (h + l - 7 * m + 114) % 31 + 1);
  }
  const floorDiv = (a, b) => Math.floor(a / b);
  function hijriToDate(y, m, d) {
    const jd = d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + floorDiv(3 + 11 * y, 30) + 1948439 - 1;
    return fromEpoch(jd - 2440588);
  }

  function computeHolidays(y, p, list) {
    const out = [];
    const inMonth = month => list.filter(d => d.amantaMonth === month && !d.adhik);
    for (const r of RULES) {
      const cands = inMonth(r.month); if (!cands.length) continue;
      let pick = null;
      for (const c of cands) if (p.tithiAt(c.date, r.part) === r.tithi) { pick = c.date; break; }
      if (pick === null) for (const c of cands) if (p.tithiAt(c.date, r.part) > r.tithi) { pick = plus(c.date, -1); break; }
      if (pick === null || +pick.slice(0, 4) !== y) continue;
      if (r.month === PHALGUNA && r.tithi === 15) {
        const bhadra = p.elongationAt(pick, PRADOSH) < 174;
        if (bhadra && p.tithiDayFraction(plus(pick, 1), 15) >= 0.75) pick = plus(pick, 1);
      }
      if (r.month === SHRAVANA && r.tithi === 23) {
        const v = cands.find(c => p.tithiAt(c.date, UDAYA) === 23);
        const vaishnava = v ? v.date : null;
        if (vaishnava !== null && vaishnava !== pick) {
          out.push(H(pick, 'Krishna Janmashtami (Smarta)', 'श्रीकृष्ण जन्माष्टमी (स्मार्त)', r.kind));
          out.push(H(vaishnava, 'Krishna Janmashtami (Vaishnava)', 'श्रीकृष्ण जन्माष्टमी (वैष्णव)', r.kind, '', true));
          continue;
        }
      }
      out.push(H(pick, r.name, r.hindi, r.kind, '', r.gazetted));
      if (r.month === PHALGUNA && r.tithi === 15) {
        let holi = plus(pick, 1);
        if (p.tithiAt(holi, UDAYA) !== 16 && p.tithiAt(plus(holi, 1), UDAYA) === 16) holi = plus(holi, 1);
        out.push(H(holi, 'Holi', 'होली', K.FESTIVAL, '', true));
      }
    }
    let prev = null;
    for (const d of list) {
      const pd = prev;
      const first = t => d.tithi === t && (pd === null || pd.tithi !== t);
      const skipped = t => pd !== null && pd.tithi < t && d.tithi > t && d.tithi - pd.tithi < 3;
      for (const t of [11, 26]) if (first(t) || skipped(t)) {
        const names = d.adhik ? ['Padmini', 'Parama'] : EKADASHI[d.amantaMonth];
        const hi = d.adhik ? ['पद्मिनी', 'परमा'] : EKADASHI_HI[d.amantaMonth];
        const n = t === 11 ? names[0] : names[1], h = t === 11 ? hi[0] : hi[1];
        if (!(t === 11 && d.amantaMonth === JYESHTHA && !d.adhik)) out.push(H(d.date, n + ' Ekadashi', h + ' एकादशी', K.VRAT));
        else out.push(H(d.date, 'Nirjala Ekadashi', 'निर्जला एकादशी', K.VRAT));
      }
      if (first(15) || skipped(15)) out.push(H(d.date, 'Purnima', 'पूर्णिमा', K.VRAT));
      if (first(30) || (pd !== null && pd.tithi >= 28 && pd.tithi <= 29 && d.tithi >= 1 && d.tithi <= 2)) out.push(H(d.date, 'Amavasya', 'अमावस्या', K.VRAT));
      prev = d;
    }
    for (const d of list) {
      const tp = p.tithiAt(d.date, PRADOSH);
      if ((tp === 13 || tp === 28) && p.tithiAt(plus(d.date, -1), PRADOSH) !== tp) out.push(H(d.date, 'Pradosh Vrat', 'प्रदोष व्रत', K.VRAT));
      if (p.tithiAt(d.date, 1.25) === 19 && p.tithiAt(plus(d.date, -1), 1.25) !== 19 && !(d.amantaMonth === ASHWIN && !d.adhik))
        out.push(H(d.date, 'Sankashti Chaturthi', 'संकष्टी चतुर्थी', K.VRAT));
    }
    const mk = p.sankranti(y, 9);
    if (mk) { out.push(H(plus(mk, -1), 'Lohri', 'लोहड़ी', K.FESTIVAL)); out.push(H(mk, 'Makar Sankranti · Khichdi · Pongal', 'मकर संक्रान्ति · खिचड़ी', K.FESTIVAL)); }
    const me = p.sankranti(y, 0);
    if (me) out.push(H(me, 'Baisakhi · Mesha Sankranti', 'बैसाखी · मेष संक्रान्ति', K.FESTIVAL));
    const fixed = (m, d, n, h, kind, gaz) => out.push(H(ymd(y, m, d), n, h, kind, '', gaz));
    fixed(1, 1, "New Year's Day", 'नववर्ष', K.OTHER, false);
    fixed(1, 26, 'Republic Day', 'गणतन्त्र दिवस', K.NATIONAL, true);
    fixed(4, 14, 'Dr. Ambedkar Jayanti', 'अम्बेडकर जयन्ती', K.NATIONAL, false);
    fixed(8, 15, 'Independence Day', 'स्वतन्त्रता दिवस', K.NATIONAL, true);
    fixed(10, 2, 'Gandhi Jayanti', 'गांधी जयन्ती', K.NATIONAL, true);
    fixed(12, 25, 'Christmas', 'क्रिसमस', K.OTHER, true);
    const ea = easter(y);
    out.push(H(plus(ea, -2), 'Good Friday', 'गुड फ्राइडे', K.OTHER, '', true));
    out.push(H(ea, 'Easter', 'ईस्टर', K.OTHER));
    const notified = ISLAMIC_NOTIFIED[y];
    if (notified) for (const [date, i] of notified) { const [n, h] = ISLAMIC_NAMES[i]; out.push(H(date, n, h, K.OTHER, 'Depends on moon sighting', true)); }
    else for (const [n, h, hm, hd] of ISLAMIC_NAMES) {
      const approx = Math.floor(((y - 622) * 33) / 32);
      for (let hy = approx - 1; hy <= approx + 2; hy++) {
        const d = plus(hijriToDate(hy, hm, hd), 1);
        if (+d.slice(0, 4) === y) out.push(H(d, n, h, K.OTHER, 'Approximate — depends on moon sighting', true));
      }
    }
    const named = out.filter(h => h.name !== 'Purnima' && h.name !== 'Amavasya');
    const result = out.filter(h => {
      if (h.name === 'Purnima') return !named.some(x => x.date === h.date && (x.name.includes('Purnima') || x.name.includes('Holika')));
      if (h.name === 'Amavasya') return !named.some(x => x.date === h.date && (x.name.includes('Amavasya') || x.name.includes('Diwali') || x.name.includes('Savitri')));
      return true;
    });
    // stable sort by date, then kind (Kotlin sortedWith is stable)
    return result.map((h, i) => [h, i]).sort((a, b) => a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : (a[0].kind - b[0].kind) || (a[1] - b[1])).map(x => x[0]);
  }

  const label = p => (p.purnimantaAdhik ? 'Adhik ' : '') + MONTHS[p.purnimantaMonth] + ' ' + paksha(p.tithi) + ' ' + tithiName(p.tithi);
  const labelHi = p => (p.purnimantaAdhik ? 'अधिक ' : '') + MONTHS_HI[p.purnimantaMonth] + ' ' + pakshaHi(p.tithi) + ' ' + tithiNameHi(p.tithi);

  let shared = null;
  G.KCPanchang = { Astro, Panchang, MONTHS, MONTHS_HI, tithiName, tithiNameHi, paksha, pakshaHi, label, labelHi, easter, hijriToDate, KIND: K,
    kashi: () => shared || (shared = new Panchang()), epochDay, fromEpoch, plus };
})(typeof window !== 'undefined' ? window : globalThis);
