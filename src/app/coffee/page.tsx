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

export default async function CoffeePage() {
  const isAdmin = (await getNotesAdmin()) !== null;

  return (
    <main className="coffee-profile" dir="rtl">
      <StatPing />
      <div className="coffee-profile__wrap">
        <h1 className="coffee-profile__title">قهوة الدكتوراه</h1>

        <div className="coffee-profile__portrait">
          <Image
            src="/images/coffee/profile.jpg"
            alt="الصورة الشخصية لصاحب الموقع"
            width={456}
            height={712}
            priority
            sizes="176px"
          />
        </div>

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

        <NotesButton isAdmin={isAdmin} />

        <p className="coffee-profile__thanks">
          أتقدّم بخالص الشكر لكل من ساعد في إنشاء هذا الموقع وتطويره.
        </p>

        <CcpBox />

        <a className="coffee-profile__email" href="mailto:edumoustapha60@gmail.com" dir="ltr">
          edumoustapha60@gmail.com
        </a>
        <div>
          <a className="coffee-profile__email" href="mailto:abdelouahab.mostafa.etu@centre-univ-mila.dz" dir="ltr">
            abdelouahab.mostafa.etu@centre-univ-mila.dz
          </a>
        </div>
      </div>
    </main>
  );
}
