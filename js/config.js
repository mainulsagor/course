/* ===== SETUP =====
   Paste your Supabase project URL and "anon public" (publishable) key here (see README.md).
   While both are empty the site runs in DEMO MODE: accounts and uploads are saved
   only in the browser you are using. Never paste the "service_role" key. */
window.EU_CONFIG = {
  supabaseUrl: "https://ebiclhohsxfdfavpkqry.supabase.co",
  supabaseKey: "sb_publishable_QPzio-RukaSSQLIUQPNgsw_a-FS7loR",

  /* defaults; the admin panel can change these */
  settings: {
    siteName: "Eudaimonia",
    tagline: "Learn. Remember. Improve.",
    heroTitle: "Eudaimonia",
    heroText: "A quiet hall for words, stories and daily practice.",
    heroImage: "",
    membersOnly: ["quiz", "barrons.html", "wordsmart.html", "planner.html", "exams.html"],
    hiddenMenu: []
  },
  pages: [
    { title: "Home", file: "index.html" },
    { title: "Stories", file: "stories.html" },
    { title: "Daily quiz", file: "days.html" },
    { title: "Exams", file: "exams.html" },
    { title: "Barron's 333", file: "barrons.html" },
    { title: "Word Smart", file: "wordsmart.html" },
    { title: "Flashcards", file: "vocabulary_flashcards_final.html" },
    { title: "Grammar", file: "grammar.html" },
    { title: "Planner", file: "planner.html" }
  ],
  stories: [42, 44],
  days: [43, 44]
};
