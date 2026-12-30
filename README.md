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

## Version 5: admin control

### Turn it on (once)
1. Supabase > SQL Editor > New query > paste all of `database/update-v5.sql` > Run.
   (New project: run `setup.sql` first, then `update-v5.sql`.)
2. Upload all files of this folder to GitHub, replacing the old ones.
3. Log in as admin and open **Admin panel**.

### What the admin can do
- **Edit pages:** open Home, Stories, Daily quiz, Grammar or your own page and press "Edit this page".
  Click text to type, change pictures, delete sections, drag to reorder, drag new blocks in, then Save.
  "Reset page" brings back the original. On a phone, use the arrow buttons instead of dragging.
- **Pages / Menu / Media:** create and delete pages, reorder and rename the menu, add links, manage pictures.
- **Flashcards:** add, edit, delete site cards and built-in words.
- **Member work:** every member's flashcards and pictures, planner tasks, routine, results. Edit, delete, or give a task.

### Good to know
- Each member sees only their own cards, under "My cards". The "Main deck" total has only built-in and admin cards.
- A member's planner tasks appear in the panel after that member opens the planner once.
- If a member has the planner open while you change their tasks, their next save can replace your change.
- Barron's, Word Smart, Grammar and Day quiz questions cannot be edited in the panel.
- "Remove" on a built-in page or file hides it. The file itself stays on GitHub.

## Version 6: plugins and bKash / Nagad payments

1. Supabase > SQL Editor: run `database/update-v6.sql` (after `update-v5.sql`).
2. Upload all files to GitHub.
3. Admin panel > **Plugins** > bKash / Nagad: enter your numbers, add plans, tick the paid pages, turn **On**, Save.
4. Admin panel > **Payments**: check each TrxID in your bKash/Nagad app, then Approve or Reject.

Other plugins: Announcement bar, WhatsApp button. New plugins go in `js/plugins.js`.

Limits: payments are checked by you, not automatically. The paid lock hides pages on screen; a technical
person can still get the content (built-in files are public on GitHub). Automatic checkout needs merchant
API keys and a server function (for example a Supabase Edge Function). Never put secret keys in these files.

## Version 7: course selling

1. Supabase > SQL Editor: run `update-v5.sql`, `update-v6.sql`, then `update-v7.sql` (in `database/`).
2. Upload all files to GitHub.
3. Admin panel > **Courses** > "Add sample courses and packages".
4. Admin panel > **Packages**: set your names and prices (the sample prices are examples), Save.
5. Admin panel > **Plugins**: enter your bKash / Nagad number, turn payments On.
6. Admin panel > **Payments**: approve buyers.

Lesson notes and video links are protected by the database. Pages that lessons open (quizzes, Word Smart,
Barron's) are files in the public site, so their lock is on screen only. A buyer can still copy and share a
YouTube link, even an unlisted one.
