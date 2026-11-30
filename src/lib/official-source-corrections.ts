/** Exact, manually verified moves published by Rutgers. No arbitrary URL rewriting. */
const RUTGERS_MOVED_EXAMS = [
  'Written%20Exams%20Aug23.pdf',
  'Jan%202024%20Written%20Exams-3.pdf',
  'wqF24.pdf', 'wqS25.pdf', 'wqF25.pdf', 'wqS26.pdf',
];
const OLD_BASE = 'https://www.math.rutgers.edu/images/documents/graduate/exams/';
const corrections = new Map(RUTGERS_MOVED_EXAMS.map((file) => [OLD_BASE + file, OLD_BASE + 'archived/' + file]));

export function correctedOfficialSource(source: string): string {
  return corrections.get(source.trim()) ?? source;
}
