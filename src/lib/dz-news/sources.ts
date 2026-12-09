/** Algerian sources (official universities/faculties + unofficial aggregators) mapped to official wilaya codes (01..58, 00=national). */
export type DzSource = {
  id: string;
  name: string;
  wilaya: string;
  base: string;
  pages?: string[];
  official?: boolean;
  /** Dedicated mathematics faculty/department — all PhD announcements are math. */
  mathFaculty?: boolean;
  /** National ministry / research authority — general calendars apply to all fields including math. */
  national?: boolean;
  type?: "telegram" | "rss";
};

export const DZ_SOURCES: DzSource[] = [
  // ── هيئات وطنية رسمية (00) ──
  { id: "mesrs", name: "وزارة التعليم العالي", wilaya: "00", base: "https://www.mesrs.dz", national: true },
  { id: "mesrs-ar", name: "وزارة التعليم العالي (العربية)", wilaya: "00", base: "https://www.mesrs.dz/ar", national: true },
  { id: "mesrs-fr", name: "وزارة التعليم العالي (FR)", wilaya: "00", base: "https://www.mesrs.dz/fr", national: true },
  { id: "dgrsdt", name: "المديرية العامة للبحث العلمي DGRSDT", wilaya: "00", base: "https://www.dgrsdt.dz", national: true },
  { id: "cerist", name: "CERIST", wilaya: "16", base: "https://www.cerist.dz" },

  // ── كليات الرياضيات والعلوم الدقيقة ──
  { id: "usthb-fm", name: "كلية الرياضيات USTHB", wilaya: "16", base: "https://fmath.usthb.dz", pages: ["https://fmath.usthb.dz", "https://fmath.usthb.dz/facult%C3%A9/actualit%C3%A9s"], mathFaculty: true },
  { id: "setif-fs", name: "كلية العلوم - جامعة سطيف 1", wilaya: "19", base: "https://fsciences.univ-setif.dz" },
  { id: "tiaret-fmi", name: "كلية الرياضيات والإعلام الآلي - تيارت", wilaya: "14", base: "https://fmi.univ-tiaret.dz" },
  { id: "boumerdes-fs", name: "كلية العلوم - جامعة بومرداس", wilaya: "35", base: "https://fs.univ-boumerdes.dz" },

  // ── الجامعات الجزائرية والمدارس العليا حسب الولاية ──
  { id: "adrar", name: "جامعة أدرار", wilaya: "01", base: "https://www.univ-adrar.edu.dz" },
  { id: "chlef", name: "جامعة الشلف", wilaya: "02", base: "https://www.univ-chlef.dz" },
  { id: "laghouat", name: "جامعة الأغواط", wilaya: "03", base: "https://www.lagh-univ.dz" },
  { id: "ensm", name: "المدرسة العليا للأساتذة - الأغواط", wilaya: "03", base: "https://www.ens-lagh.dz" },
  { id: "oeb", name: "جامعة أم البواقي", wilaya: "04", base: "https://www.univ-oeb.dz" },
  { id: "batna1", name: "جامعة باتنة 1", wilaya: "05", base: "https://www.univ-batna.dz" },
  { id: "batna2", name: "جامعة باتنة 2", wilaya: "05", base: "https://www.univ-batna2.dz" },
  { id: "bejaia", name: "جامعة بجاية", wilaya: "06", base: "https://www.univ-bejaia.dz" },
  { id: "bejaia2", name: "جامعة بجاية (العربية)", wilaya: "06", base: "https://www.univ-bejaia.dz/ar" },
  { id: "biskra", name: "جامعة بسكرة", wilaya: "07", base: "https://www.univ-biskra.dz" },
  { id: "bechar", name: "جامعة بشار", wilaya: "08", base: "https://www.univ-bechar.dz" },
  { id: "blida", name: "جامعة البليدة 1", wilaya: "09", base: "https://www.univ-blida.dz" },
  { id: "bouira", name: "جامعة البويرة", wilaya: "10", base: "https://www.univ-bouira.dz" },
  { id: "tamanrasset", name: "جامعة تمنراست", wilaya: "11", base: "https://www.univ-tam.dz" },
  { id: "tebessa", name: "جامعة تبسة", wilaya: "12", base: "https://www.univ-tebessa.dz" },
  { id: "tlemcen", name: "جامعة تلمسان", wilaya: "13", base: "https://www.univ-tlemcen.dz" },
  { id: "tiaret", name: "جامعة تيارت", wilaya: "14", base: "https://www.univ-tiaret.dz" },
  { id: "tizi", name: "جامعة تيزي وزو", wilaya: "15", base: "https://www.ummto.dz" },
  { id: "tiziouzou2", name: "جامعة تيزي وزو (العربية)", wilaya: "15", base: "https://www.ummto.dz/ar" },
  { id: "usthb", name: "USTHB", wilaya: "16", base: "https://www.usthb.dz" },
  { id: "alger1", name: "جامعة الجزائر 1", wilaya: "16", base: "https://www.univ-alger.dz" },
  { id: "kouba", name: "المدرسة العليا للأساتذة - القبة", wilaya: "16", base: "https://www.ens-kouba.dz" },
  { id: "ens-bou", name: "المدرسة العليا للأساتذة - بوزريعة", wilaya: "16", base: "https://www.ens-bouzareah.dz" },
  { id: "djelfa", name: "جامعة الجلفة", wilaya: "17", base: "https://www.univ-djelfa.dz" },
  { id: "jijel", name: "جامعة جيجل", wilaya: "18", base: "https://www.univ-jijel.dz" },
  { id: "setif", name: "جامعة سطيف 1", wilaya: "19", base: "https://www.univ-setif.dz" },
  { id: "ens-setif", name: "المدرسة العليا للأساتذة - سطيف", wilaya: "19", base: "https://www.ens-setif.dz" },
  { id: "saida", name: "جامعة سعيدة", wilaya: "20", base: "https://www.univ-saida.dz" },
  { id: "skikda", name: "جامعة سكيكدة", wilaya: "21", base: "https://www.univ-skikda.dz" },
  { id: "sba", name: "جامعة سيدي بلعباس", wilaya: "22", base: "https://www.univ-sba.dz" },
  { id: "annaba", name: "جامعة عنابة", wilaya: "23", base: "https://www.univ-annaba.dz" },
  { id: "guelma", name: "جامعة قالمة", wilaya: "24", base: "https://www.univ-guelma.dz" },
  { id: "constantine1", name: "جامعة قسنطينة 1", wilaya: "25", base: "https://www.umc.edu.dz" },
  { id: "constantine2", name: "جامعة قسنطينة 2", wilaya: "25", base: "https://www.univ-constantine2.dz" },
  { id: "medea", name: "جامعة المدية", wilaya: "26", base: "https://www.univ-medea.dz" },
  { id: "mostaganem", name: "جامعة مستغانم", wilaya: "27", base: "https://www.univ-mosta.dz" },
  { id: "msila", name: "جامعة المسيلة", wilaya: "28", base: "https://www.univ-msila.dz" },
  { id: "mascara", name: "جامعة معسكر", wilaya: "29", base: "https://www.univ-mascara.dz" },
  { id: "ouargla", name: "جامعة ورقلة", wilaya: "30", base: "https://www.univ-ouargla.dz" },
  { id: "univ-ouargla2", name: "جامعة ورقلة (العربية)", wilaya: "30", base: "https://www.univ-ouargla.dz/ar" },
  { id: "ens-vst", name: "المدرسة العليا للأساتذة - ورقلة", wilaya: "30", base: "https://www.ens-ouargla.dz" },
  { id: "oran1", name: "جامعة وهران 1", wilaya: "31", base: "https://www.univ-oran1.dz" },
  { id: "usto", name: "USTO-MB وهران", wilaya: "31", base: "https://www.univ-usto.dz" },
  { id: "elbayadh", name: "المركز الجامعي البيض", wilaya: "32", base: "https://www.cu-elbayadh.dz" },
  { id: "bba", name: "جامعة برج بوعريريج", wilaya: "34", base: "https://www.univ-bba.dz" },
  { id: "boumerdes", name: "جامعة بومرداس", wilaya: "35", base: "https://www.univ-boumerdes.dz" },
  { id: "eltarf", name: "جامعة الطارف", wilaya: "36", base: "https://www.univ-eltarf.dz" },
  { id: "tissemsilt", name: "جامعة تيسمسيلت", wilaya: "38", base: "https://www.univ-tissemsilt.dz" },
  { id: "eloued", name: "جامعة الوادي", wilaya: "39", base: "https://www.univ-eloued.dz" },
  { id: "khenchela", name: "جامعة خنشلة", wilaya: "40", base: "https://www.univ-khenchela.dz" },
  { id: "souk", name: "جامعة سوق أهراس", wilaya: "41", base: "https://www.univ-soukahras.dz" },
  { id: "tipaza", name: "المركز الجامعي تيبازة", wilaya: "42", base: "https://www.cu-tipaza.dz" },
  { id: "mila", name: "المركز الجامعي ميلة", wilaya: "43", base: "https://www.centre-univ-mila.dz" },
  { id: "aindefla", name: "جامعة خميس مليانة", wilaya: "44", base: "https://www.univ-dbkm.dz" },
  { id: "naama", name: "المركز الجامعي النعامة", wilaya: "45", base: "https://www.cuniv-naama.dz" },
  { id: "temouchent", name: "جامعة عين تموشنت", wilaya: "46", base: "https://www.univ-temouchent.edu.dz" },
  { id: "ghardaia", name: "جامعة غرداية", wilaya: "47", base: "https://www.univ-ghardaia.edu.dz" },
  { id: "relizane", name: "جامعة غليزان", wilaya: "48", base: "https://www.univ-relizane.dz" },

  // ── مصادر غير رسمية + بحث الويب (تُقبل فقط بعد تحليل المحتوى والتأكد من الرياضيات) ──
  { id: "gnews-ar", name: "أخبار الويب (عربي)", wilaya: "00", base: "https://news.google.com/rss/search?q=%D9%85%D8%B3%D8%A7%D8%A8%D9%82%D8%A9+%D8%A7%D9%84%D8%AF%D9%83%D8%AA%D9%88%D8%B1%D8%A7%D9%87+%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A%D8%A7%D8%AA+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1&hl=ar&gl=DZ&ceid=DZ:ar", official: false, type: "rss" },
  { id: "gnews-fr", name: "أخبار الويب (فرنسي)", wilaya: "00", base: "https://news.google.com/rss/search?q=concours+doctorat+math%C3%A9matiques+Alg%C3%A9rie&hl=fr&gl=DZ&ceid=DZ:fr", official: false, type: "rss" },
  { id: "tg-univdz24", name: "قناة University Dz (تلغرام)", wilaya: "00", base: "https://t.me/s/univdz24", official: false, type: "telegram" },
  { id: "tg-mathdz", name: "قناة Math DZ (تلغرام)", wilaya: "00", base: "https://t.me/s/math_dz", official: false, type: "telegram" },
  { id: "webdoctorat-elkhadra", name: "دليل الدكتوراه - الخضرة (غير رسمي)", wilaya: "00", base: "https://webdoctorat.elkhadra.com", official: false },
  { id: "elkhadra", name: "موقع الخضرة (غير رسمي)", wilaya: "00", base: "https://www.elkhadra.com", official: false },
  { id: "infoetudiant", name: "Info Etudiant (غير رسمي)", wilaya: "00", base: "https://www.infoetudiant.com", official: false },
];

export const SOURCE_WILAYA = Object.fromEntries(DZ_SOURCES.map((s) => [s.id, s.wilaya]));
