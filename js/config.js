/* ===== SETUP =====
   Paste your Supabase project URL and "anon public" (publishable) key here (see README.md).
   While both are empty the site runs in DEMO MODE: accounts and uploads are saved
   only in the browser you are using. Never paste the "service_role" key. */
window.EU_CONFIG = {
  supabaseUrl: "https://mzlwdukwcglszrkhiakw.supabase.co",
  supabaseKey: "sb_publishable_3vH1ZyYTSqJR2JQ9rvTLtA_LJY1Y3wJ",

  /* defaults; the admin panel can change these */
  settings: {
    siteName: "Eudaimonia",
    tagline: "Learn. Remember. Improve.",
    heroTitle: "Eudaimonia",
    heroText: "Courses for vocabulary, grammar and job exam preparation.",
    heroImage: "",
    membersOnly: ["quiz", "barrons.html", "wordsmart.html", "planner.html"],
    hiddenMenu: []
  },
  pages: [
    { title: "Home", file: "index.html" },
    { title: "Courses", file: "courses.html" },
    { title: "Packages", file: "pricing.html" },
    { title: "Stories", file: "stories.html" },
    { title: "Daily quiz", file: "days.html" },
    { title: "Barron's 333", file: "barrons.html" },
    { title: "Word Smart", file: "wordsmart.html" },
    { title: "Flashcards", file: "vocabulary_flashcards_final.html" },
    { title: "Grammar", file: "grammar.html" },
    { title: "Planner", file: "planner.html" }
  ],
  stories: [42, 44],
  days: [43, 44]
};

/* Sample courses and packages. Admin panel > Courses > "Add sample courses and packages".
   The prices are examples only: change them to yours. */
window.EU_STARTER = {
  courses: [
    { id: "vocab", title: "Vocabulary Builder", level: "All levels", summary: "Flashcards, 1800 Word Smart questions and the Barron's 333 exam.", cover: "images/ancient-library.jpg", lessons: [
      { id: "l1", title: "Learn with flashcards", free: true, link: "vocabulary_flashcards_final.html" },
      { id: "l2", title: "Word Smart quiz", link: "wordsmart.html" },
      { id: "l3", title: "Barron's 333 exam", link: "barrons.html" } ] },
    { id: "daily", title: "Daily Practice Tests", level: "Exam preparation", summary: "One vocabulary test a day, with explanations.", cover: "images/ancient-scrolls.jpg", lessons: [
      { id: "l1", title: "Day 43 test", free: true, link: "quizzes/day43.htm" },
      { id: "l2", title: "Day 44 test", link: "quizzes/day44.htm" } ] },
    { id: "grammar", title: "Grammar Basics", level: "Beginner", summary: "Short drills with the reason for every answer.", cover: "images/greek-philosophy.jpg", free: true, lessons: [
      { id: "l1", title: "Grammar drills", link: "grammar.html" } ] }
  ],
  plans: [
    { id: "basic", name: "Basic", price: 199, days: 30, features: "Vocabulary Builder course\nWord Smart quiz", courses: ["vocab"], pages: ["wordsmart.html"] },
    { id: "standard", name: "Standard", price: 499, days: 90, popular: true, features: "Vocabulary Builder course\nDaily Practice Tests\nBarron's 333 and Word Smart", courses: ["vocab", "daily"], pages: ["wordsmart.html", "barrons.html", "quiz"] },
    { id: "premium", name: "Premium", price: 999, days: 365, features: "Every course, including new ones\nAll exams for one year", courses: ["*"], pages: ["wordsmart.html", "barrons.html", "quiz"] }
  ]
};
