// محتوى قسم الإعلام الآلي المستقل بالكامل عن قسم الرياضيات.
// أي أخبار أو تجارب أو فرص أو كتب أو محاضرات أو مساهمين يُضافون هنا يظهرون
// في /informatique فقط، ولا يختلطون أبدًا بمحتوى قسم الرياضيات.

export type InformatiqueNewsItem = {
  id: string;
  university: string;
  wilaya?: string;
  title: string;
  summary?: string;
  deadline?: string;
  registrationEnd?: string;
  sourceUrl: string;
  publishedAt?: string;
};

export type InformatiqueStory = {
  id: string;
  slug: string;
  name: string;
  university?: string;
  year?: number;
  title: string;
  excerpt: string;
  story: string;
  viewCount: number;
  likesCount: number;
};

export type InformatiqueOpportunity = {
  id: string;
  title: string;
  institution: string;
  country: string;
  deadline?: string;
  funding?: string;
  url: string;
  summary?: string;
};

export type InformatiqueBook = {
  id: string;
  title: string;
  author: string;
  specialty: string;
  summary?: string;
  downloadUrl: string;
};

export type InformatiqueLecture = {
  id: string;
  title: string;
  module: string;
  university: string;
  level?: string;
  fileUrl: string;
};

export type InformatiqueContributor = {
  id: string;
  name: string;
  image: string | null;
  points: number;
  contributionsCount: number;
};

// تُملأ هذه القوائم تدريجيًا بمحتوى الإعلام الآلي فقط (منفصلة كليًا عن الرياضيات)
export const INFORMATIQUE_NEWS: InformatiqueNewsItem[] = [];
export const INFORMATIQUE_STORIES: InformatiqueStory[] = [];
export const INFORMATIQUE_OPPORTUNITIES: InformatiqueOpportunity[] = [];
export const INFORMATIQUE_BOOKS: InformatiqueBook[] = [];
export const INFORMATIQUE_LECTURES: InformatiqueLecture[] = [];
export const INFORMATIQUE_CONTRIBUTORS: InformatiqueContributor[] = [];
