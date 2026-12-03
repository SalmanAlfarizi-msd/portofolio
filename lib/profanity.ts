/** Filter kata kasar sederhana (Indonesia + Inggris). Tambah sendiri kalau perlu. */
const WORDS = [
  "anjing",
  "anjg",
  "anjir",
  "bangsat",
  "bajingan",
  "kontol",
  "memek",
  "ngentot",
  "entot",
  "jancok",
  "jancuk",
  "cok",
  "goblok",
  "tolol",
  "babi",
  "asu",
  "pepek",
  "pantek",
  "tai",
  "kampret",
  "brengsek",
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "dick",
  "cunt",
  "nigger",
  "slut",
  "whore",
];

const LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

export function hasProfanity(text: string) {
  const normalized = text
    .toLowerCase()
    .replace(/[013457@$]/g, (c) => LEET[c] ?? c)
    .replace(/(.)\1{2,}/g, "$1$1");
  const tokens = normalized.split(/[^a-z]+/).filter(Boolean);
  return tokens.some((t) => WORDS.includes(t));
}
