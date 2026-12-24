import type { Metadata } from "next";
import Image from "next/image";
import "./profile.css";
import { getNotesAdmin } from "@/lib/notes-admin";
import { NotesButton } from "./notes-button";
import StatPing from "./StatPing";
import { CcpBox } from "./CcpBox";

export const metadata: Metadata = {
  title: "قهوة الدكتوراه",
  description: "نبذة عن صاحب منصة DocMath DZ وشكر لكل من ساهم في إنشائها.",
};

const THANKS_PAGES = [
  {
    name: "Préparation Doctorat Mathématiques",
    kind: "مجموعة فيسبوك",
    url: "https://facebook.com/groups/1605078846488814/",
    cover: "/images/coffee/thanks/preparation-doctorat-mathematiques.svg",
    coverAlt: "غلاف مجموعة Préparation Doctorat Mathématiques",
  },
  {
    name: "Prof: Seddik Merdaci's Page for Mathematics",
    kind: "صفحة فيسبوك",
    url: "https://www.facebook.com/profile.php?id=100076255770981",
    cover: "/images/coffee/thanks/prof-merdaci.svg",
    coverAlt: "غلاف صفحة الأستاذ مرداسي",
  },
  {
    name: "ALI MATHS",
    kind: "صفحة فيسبوك",
    url: "https://www.facebook.com/ALI.MATHS.11",
    cover: "/images/coffee/thanks/ali-maths.svg",
    coverAlt: "غلاف صفحة ALI MATHS",
  },
];

const CONTACTS = [
  { label: "للتواصل", email: "founder@docmathdz.dev" },
  { label: "للدعم", email: "support@docmathdz.dev" },
  { label: "للاستفسار أو طلب خدمة", email: "info@docmathdz.dev" },
];

export default async function CoffeePage() {
  const isAdmin = (await getNotesAdmin()) !== null;

  return (
    <main className="coffee-profile" dir="rtl">
      <StatPing />
      <div className="coffee-profile__wrap">
        <h1 className="coffee-profile__title">قهوة الدكتوراه</h1>

        <div className="coffee-profile__head">
          <div className="coffee-profile__portrait">
            <Image
              src="/images/coffee/profile.jpg"
              alt="الصورة الشخصية لصاحب الموقع"
              width={456}
              height={712}
              priority
              sizes="104px"
            />
          </div>

          <div className="coffee-profile__identity">
            <h2 className="coffee-profile__name">عبد الوهاب مصطفى</h2>
            <p className="coffee-profile__bio">
              أنا طالب في جامعة عبد الحفيظ بوالصوف بميلة، تخصص الرياضيات الأساسية.
            </p>
            <a
              className="coffee-profile__university"
              href="https://www.univ-mila.dz/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="زيارة الموقع الرسمي لجامعة ميلة"
            >
              <Image
                src="/images/coffee/university-mila-logo.png"
                alt="شعار جامعة عبد الحفيظ بوالصوف بميلة"
                width={162}
                height={40}
              />
            </a>
            <a
              className="coffee-profile__uni-email"
              href="mailto:abdelouahab.mostafa.etu@centre-univ-mila.dz"
              dir="ltr"
            >
              abdelouahab.mostafa.etu@centre-univ-mila.dz
            </a>
          </div>
        </div>

        <NotesButton isAdmin={isAdmin} />

        <p className="coffee-profile__thanks">
          أتقدّم بخالص الشكر لكل من ساعد في إنشاء هذا الموقع وتطويره.
        </p>

        <CcpBox />

        <section className="thanks-list" aria-labelledby="coffee-thanks-title">
          <h2 id="coffee-thanks-title">شكرًا للصفحات ومجموعات فيسبوك</h2>
          <p className="thanks-list__intro">لولاها لما تمكّنا من بناء هذا الموقع.</p>

          {THANKS_PAGES.map((page) => (
            <div className="thanks-item" key={page.url}>
              <a href={page.url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="thanks-item__cover" src={page.cover} alt={page.coverAlt} loading="lazy" />
              </a>
              <div className="thanks-item__text">
                <h3>
                  <a href={page.url} target="_blank" rel="noopener noreferrer" dir="ltr">
                    {page.name}
                  </a>
                </h3>
                <p className="thanks-item__kind">{page.kind}</p>
              </div>
            </div>
          ))}
        </section>

        <div className="coffee-contributors">
          <p>شكرًا لكل من ساهم في دعم الموقع ماليًا أو بالمواضيع.</p>
          <p>شكرًا لأولئك الذين قاموا بتصوير المواضيع، شكرًا للجميع.</p>
        </div>

        <div className="coffee-contacts">
          {CONTACTS.map((contact) => (
            <div key={contact.email}>
              <span>{contact.label}</span>
              <a href={`mailto:${contact.email}`} dir="ltr">
                {contact.email}
              </a>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
