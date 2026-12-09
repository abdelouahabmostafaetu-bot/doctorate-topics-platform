/** Algerian sources (official universities/faculties + unofficial aggregators). Auto-detected: WP REST → RSS → HTML / Telegram. */
export type DzSource = {
  id: string;
  name: string;
  base: string;
  pages?: string[];
  official?: boolean;
  /** Dedicated mathematics faculty/department — all PhD announcements are math. */
  mathFaculty?: boolean;
  /** National ministry / research authority — general calendars apply to all fields including math. */
  national?: boolean;
  type?: "telegram";
};

export const DZ_SOURCES: DzSource[] = [
  // ── هيئات وطنية رسمية ──
  { id: "mesrs", name: "وزارة التعليم العالي", base: "https://www.mesrs.dz", national: true },
  { id: "mesrs-ar", name: "وزارة التعليم العالي (العربية)", base: "https://www.mesrs.dz/ar", national: true },
  { id: "mesrs-fr", name: "وزارة التعليم العالي (FR)", base: "https://www.mesrs.dz/fr", national: true },
  { id: "dgrsdt", name: "المديرية العامة للبحث العلمي DGRSDT", base: "https://www.dgrsdt.dz", national: true },
  { id: "cerist", name: "CERIST", base: "https://www.cerist.dz" },

  // ── كليات الرياضيات والعلوم الدقيقة ──
  { id: "usthb-fm", name: "كلية الرياضيات USTHB", base: "https://fmath.usthb.dz", pages: ["https://fmath.usthb.dz", "https://fmath.usthb.dz/facult%C3%A9/actualit%C3%A9s"], mathFaculty: true },
  { id: "setif-fs", name: "كلية العلوم - جامعة سطيف 1", base: "https://fsciences.univ-setif.dz" },
  { id: "tiaret-fmi", name: "كلية الرياضيات والإعلام الآلي - تيارت", base: "https://fmi.univ-tiaret.dz" },
  { id: "boumerdes-fs", name: "كلية العلوم - جامعة بومرداس", base: "https://fs.univ-boumerdes.dz" },

  // ── الجامعات الجزائرية والمدارس العليا (ذات شعب رياضيات/علوم) ──
  { id: "usthb", name: "USTHB", base: "https://www.usthb.dz" },
  { id: "alger1", name: "جامعة الجزائر 1", base: "https://www.univ-alger.dz" },
  { id: "blida", name: "جامعة البليدة 1", base: "https://www.univ-blida.dz" },
  { id: "setif", name: "جامعة سطيف 1", base: "https://www.univ-setif.dz" },
  { id: "annaba", name: "جامعة عنابة", base: "https://www.univ-annaba.dz" },
  { id: "oran1", name: "جامعة وهران 1", base: "https://www.univ-oran1.dz" },
  { id: "batna1", name: "جامعة باتنة 1", base: "https://www.univ-batna.dz" },
  { id: "batna2", name: "جامعة باتنة 2", base: "https://www.univ-batna2.dz" },
  { id: "biskra", name: "جامعة بسكرة", base: "https://www.univ-biskra.dz" },
  { id: "tlemcen", name: "جامعة تلمسان", base: "https://www.univ-tlemcen.dz" },
  { id: "msila", name: "جامعة المسيلة", base: "https://www.univ-msila.dz" },
  { id: "tebessa", name: "جامعة تبسة", base: "https://www.univ-tebessa.dz" },
  { id: "kouba", name: "المدرسة العليا للأساتذة - القبة", base: "https://www.ens-kouba.dz" },
  { id: "skikda", name: "جامعة سكيكدة", base: "https://www.univ-skikda.dz" },
  { id: "constantine1", name: "جامعة قسنطينة 1", base: "https://www.umc.edu.dz" },
  { id: "constantine2", name: "جامعة قسنطينة 2", base: "https://www.univ-constantine2.dz" },
  { id: "bejaia", name: "جامعة بجاية", base: "https://www.univ-bejaia.dz" },
  { id: "bejaia2", name: "جامعة بجاية (العربية)", base: "https://www.univ-bejaia.dz/ar" },
  { id: "ouargla", name: "جامعة ورقلة", base: "https://www.univ-ouargla.dz" },
  { id: "univ-ouargla2", name: "جامعة ورقلة (العربية)", base: "https://www.univ-ouargla.dz/ar" },
  { id: "tizi", name: "جامعة تيزي وزو", base: "https://www.ummto.dz" },
  { id: "tiziouzou2", name: "جامعة تيزي وزو (العربية)", base: "https://www.ummto.dz/ar" },
  { id: "sba", name: "جامعة سيدي بلعباس", base: "https://www.univ-sba.dz" },
  { id: "mostaganem", name: "جامعة مستغانم", base: "https://www.univ-mosta.dz" },
  { id: "chlef", name: "جامعة الشلف", base: "https://www.univ-chlef.dz" },
  { id: "laghouat", name: "جامعة الأغواط", base: "https://www.lagh-univ.dz" },
  { id: "djelfa", name: "جامعة الجلفة", base: "https://www.univ-djelfa.dz" },
  { id: "guelma", name: "جامعة قالمة", base: "https://www.univ-guelma.dz" },
  { id: "jijel", name: "جامعة جيجل", base: "https://www.univ-jijel.dz" },
  { id: "saida", name: "جامعة سعيدة", base: "https://www.univ-saida.dz" },
  { id: "mascara", name: "جامعة معسكر", base: "https://www.univ-mascara.dz" },
  { id: "medea", name: "جامعة المدية", base: "https://www.univ-medea.dz" },
  { id: "boumerdes", name: "جامعة بومرداس", base: "https://www.univ-boumerdes.dz" },
  { id: "souk", name: "جامعة سوق أهراس", base: "https://www.univ-soukahras.dz" },
  { id: "usto", name: "USTO-MB وهران", base: "https://www.univ-usto.dz" },
  { id: "eloued", name: "جامعة الوادي", base: "https://www.univ-eloued.dz" },
  { id: "adrar", name: "جامعة أدرار", base: "https://www.univ-adrar.edu.dz" },
  { id: "tiaret", name: "جامعة تيارت", base: "https://www.univ-tiaret.dz" },
  { id: "relizane", name: "جامعة غليزان", base: "https://www.univ-relizane.dz" },
  { id: "khenchela", name: "جامعة خنشلة", base: "https://www.univ-khenchela.dz" },
  { id: "oeb", name: "جامعة أم البواقي", base: "https://www.univ-oeb.dz" },
  { id: "bouira", name: "جامعة البويرة", base: "https://www.univ-bouira.dz" },
  { id: "bba", name: "جامعة برج بوعريريج", base: "https://www.univ-bba.dz" },
  { id: "tamanrasset", name: "جامعة تمنراست", base: "https://www.univ-tam.dz" },
  { id: "naama", name: "المركز الجامعي النعامة", base: "https://www.cuniv-naama.dz" },
  { id: "ghardaia", name: "جامعة غرداية", base: "https://www.univ-ghardaia.edu.dz" },
  { id: "tissemsilt", name: "جامعة تيسمسيلت", base: "https://www.univ-tissemsilt.dz" },
  { id: "temouchent", name: "جامعة عين تموشنت", base: "https://www.univ-temouchent.edu.dz" },
  { id: "eltarf", name: "جامعة الطارف", base: "https://www.univ-eltarf.dz" },
  { id: "mila", name: "المركز الجامعي ميلة", base: "https://www.centre-univ-mila.dz" },
  { id: "bechar", name: "جامعة بشار", base: "https://www.univ-bechar.dz" },
  { id: "ensm", name: "المدرسة العليا للأساتذة - الأغواط", base: "https://www.ens-lagh.dz" },
  { id: "ens-setif", name: "المدرسة العليا للأساتذة - سطيف", base: "https://www.ens-setif.dz" },
  { id: "ens-bou", name: "المدرسة العليا للأساتذة - بوزريعة", base: "https://www.ens-bouzareah.dz" },
  { id: "ens-vst", name: "المدرسة العليا للأساتذة - ورقلة", base: "https://www.ens-ouargla.dz" },

  // ── مصادر غير رسمية (تُقبل فقط بعد تحليل المحتوى والتأكد من الرياضيات) ──
  { id: "tg-univdz24", name: "قناة University Dz (تلغرام)", base: "https://t.me/s/univdz24", official: false, type: "telegram" },
  { id: "tg-mathdz", name: "قناة Math DZ (تلغرام)", base: "https://t.me/s/math_dz", official: false, type: "telegram" },
  { id: "webdoctorat-elkhadra", name: "دليل الدكتوراه - الخضرة (غير رسمي)", base: "https://webdoctorat.elkhadra.com", official: false },
  { id: "elkhadra", name: "موقع الخضرة (غير رسمي)", base: "https://www.elkhadra.com", official: false },
  { id: "infoetudiant", name: "Info Etudiant (غير رسمي)", base: "https://www.infoetudiant.com", official: false },
];
