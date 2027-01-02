# Eudaimonia website

## Try it now (demo mode)
Open `index.html`. Accounts and uploads are saved only in your own browser.
Demo admin: user name `admin`, password `Admin@12345`

## Make it real (needed before other people use it), about 15 minutes, free plan
1. Create a project at https://supabase.com.
2. SQL Editor > New query > paste all of `database/setup.sql` > Run. (Use a new project, or one without these tables.)
3. Project Settings > API: copy the Project URL and the **anon public / publishable** key into `js/config.js`.
   Never use the `service_role` or secret key.
4. Authentication > Sign In / Providers > Email: turn **Confirm email** off. Members have no email, so this is required.
5. Upload the whole folder to GitHub. Register on your website with the user name you want for yourself.
6. SQL Editor: `update public.profiles set role = 'admin' where username = 'yourname';`

## Who can do what
| | Visitor | Member | Admin |
|---|---|---|---|
| Home, stories, grammar, flashcards | yes | yes | yes |
| Exams and planner | no | yes | yes |
| Own flashcards with pictures, own routine | no | yes | yes |
| Upload pages, quizzes, stories; shared flashcards; site settings; members | no | no | yes |

The admin can change which pages are members-only (Admin panel > Site settings).
Members register and log in with a user name and password only.
Forgot password: the member asks the admin, who presses "New password" in Admin panel > Members.
If the admin forgets their own password, run this in the SQL Editor:
`update auth.users set encrypted_password = extensions.crypt('NewPassword123', extensions.gen_salt('bf')) where email = 'yourname@user.eudaimonia.invalid';`

## Results and daily target
Barron's, Word Smart, Day 43 and Day 44 save the score when a logged-in member submits.
Members see results and set a daily target (questions per day) in My account; the admin sees results under Members.
Quizzes you upload in the admin panel do not save scores yet.
Scores are sent by the member's browser, so a skilled user could fake them. Do not use them for official grades.

## What is really protected
Accounts, uploads and admin rights are enforced by the database.
The files that ship with the site (Day 43, Day 44, Barron's, Word Smart, the two PDFs) are ordinary
files on GitHub: the members-only screen hides them, but a determined person can still open them.
To protect a quiz or story fully, upload it in the admin panel, tick "Only registered members",
and remove the built-in copy (and its number in `js/config.js`).

## Notes
- The planner's topics and timer history stay in the member's browser. The routine is saved to their account.
- Uploaded HTML pages should be a single file (styles and pictures inside it).

## Admin controls (version 4)
Already live? Run `database/update.sql` once in Supabase, then upload the new files.
- Admin panel > Create: make day quizzes, other quizzes and text pages, and edit them later. Their scores are saved.
- Admin panel > Members > Manage: each member's target, routine, flashcards and results.
- Admin panel > Pages and files: delete uploads, remove or restore built-in days and stories.
- Members' own flashcards appear only under "My words", never in the main deck.

## Editor, WhatsApp and phones
- Admin panel > Home page: reorder, edit or remove sections, change pictures, add your own headings, text, pictures and buttons.
- Admin panel > Create > Text page: the same drag-and-drop blocks.
- Admin panel > Site settings: drag the menu order, and enter a WhatsApp number to show the chat button.
- Dragging works with a mouse; on phones use the arrow buttons.

## Language and logo
- The header button switches between English and Bangla. Exam questions, the planner, the admin panel and pages you create stay in the language they were written in.
- Your own home page text: add "English = বাংলা" lines in Admin panel > Site settings.
- Logo: images/logo.svg, or upload your own in Site settings.

## Menu, courses, packages, themes
Admin panel tabs: Menu, Courses, Packages, Themes and features. Each lets you add, edit, reorder and delete.
Menu order is now set in the Menu tab. Packages are a price list only: no online payment and no access locking.
WordPress plugins cannot be installed on this site.

## Exam section and rolling planner (version 11)
- exams.html: Daily target exam (from the planner topics), Math, ICT and other subjects.
- Already live? Run `database/update-v11.sql` once in Supabase, then upload the new files.
- The schedule starts on the date `START` in `js/topics.js`. Unfinished topics stay pending and are added to the next day.
- Admin panel > Create / Upload: choose an "Exam: ..." type to add your own exam.
- Built-in questions are in `js/exam-math.js` (generated), `js/exam-bank.js` and `js/exam-vocab.js`.

## Version 13
- Already live? Run `database/update-v13.sql` once in Supabase, then upload the files.
- Admin panel > AI quiz: make questions from a PDF, picture or HTML file with your own Gemini API key (from aistudio.google.com).
- Every exam has a time choice; "No limit" is the default.
- Admin panel > Plugins: create, edit, pause and delete JavaScript plugins. Add `?noplugins` to a page address to switch them off.
