import type { Metadata } from "next";
import Image from "next/image";
import { Mail } from "lucide-react";
import "./profile.css";

export const metadata: Metadata = {
  title: "قهوة الدكتوراه",
  description: "نبذة عن صاحب منصة DocMath DZ وشكر لكل من ساهم في إنشائها.",
};

export default function CoffeePage() {
  return (
    <main className="coffee-profile" dir="rtl">
      <div className="coffee-profile__wrap">
        <header className="coffee-profile__header">
          <span className="coffee-profile__eyebrow">قهوة الدكتوراه</span>
          <h1>أهلًا، وشكرًا لزيارتك</h1>
        </header>

        <section className="coffee-profile__intro" aria-labelledby="about-heading">
          <div className="coffee-profile__portrait">
            <Image
              src="/images/coffee/profile.jpg"
              alt="الصورة الشخصية لصاحب الموقع"
              width={456}
              height={712}
              priority
              sizes="(max-width: 640px) 128px, 216px"
            />
          </div>
          <div className="coffee-profile__bio">
            <span className="coffee-profile__label">من أنا</span>
            <h2 id="about-heading">طالب رياضيات، وشغوف بالمعرفة</h2>
            <p>
              أنا طالب في جامعة عبد الحفيظ بوالصوف بميلة، تخصص الرياضيات الأساسية.
              يسعدني أن أشارك هذه المساحة مع كل من يجمعنا بهم حبّ الرياضيات والتعلّم.
            </p>
            <a
              className="coffee-profile__university"
              href="https://www.univ-mila.dz/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="زيارة الموقع الرسمي لجامعة ميلة"
            >
              <span className="coffee-profile__logo">
                <Image src="/images/coffee/university-mila-logo.png" alt="شعار جامعة عبد الحفيظ بوالصوف بميلة" width={162} height={40} />
              </span>
              <span>جامعة عبد الحفيظ بوالصوف · ميلة</span>
            </a>
          </div>
        </section>

        <section className="coffee-profile__thanks" aria-labelledby="thanks-heading">
          <span className="coffee-profile__label">كلمة شكر</span>
          <h2 id="thanks-heading">شكرًا من القلب</h2>
          <p>
            أتقدّم بخالص الشكر لكل من ساعد في إنشاء هذا الموقع وتطويره،
            ولكل من ساهم بفكرة أو جهد أو كلمة طيبة. دعمكم محلّ تقدير وامتنان.
          </p>
        </section>

        <footer className="coffee-profile__contact">
          <span>للتواصل</span>
          <a href="mailto:edumoustapha60@gmail.com">
            <Mail size={17} aria-hidden="true" />
            <span dir="ltr">edumoustapha60@gmail.com</span>
          </a>
        </footer>
      </div>
    </main>
  );
}
