# Kamala Niketan: Classroom Winding-Off Checklist
## Complete setup: Firebase, then your computer, then Vercel

Total time: about 40 minutes. Cost: ₹0 (Firebase Spark free plan + Vercel free plan).

**What is already done for you in this zip:** the app, the 1 admin + 10 teacher logins (created by one command), the security rules, and the `.env` file (created by one command). The only things that cannot be pre-filled are the values Firebase generates for *your* project, and the two commands below copy those for you, so there is nothing to type by hand.

---

## PART 1 · Firebase (about 15 minutes)

### 1.1 Create the project
1. Open https://console.firebase.google.com and sign in with a Google account (use the school's account if there is one).
2. Click **Create a project** (or **Add project**).
3. Project name: `kamala-niketan-checklist` → **Continue**.
4. Turn **Google Analytics OFF** → **Create project** → wait → **Continue**.

### 1.2 Register the web app and copy its config
1. On the project home page click the **`</>`** (Web) icon.
2. App nickname: `winding-off-checklist`. Leave "Firebase Hosting" **unticked** (Vercel will host it). Click **Register app**.
3. You will see a code box starting with `const firebaseConfig = {`.
   **Keep this page open.** You will copy that block in Part 2, step 4. (If you close it: ⚙ Project settings → General → scroll to *Your apps* → *SDK setup and configuration* → *Config*.)

### 1.3 Turn on email + password login
1. Left menu: **Build → Authentication → Get started**.
2. **Sign-in method** tab → **Email/Password** → switch **Enable** ON → **Save**.

### 1.4 Create the database
1. Left menu: **Build → Firestore Database → Create database**.
2. If it asks for an edition, keep the standard/default one. Database ID: `(default)`.
3. Location: **asia-south1 (Mumbai)**. This cannot be changed later.
4. Choose **Start in production mode** → **Create**. Wait about a minute.

### 1.5 Paste the security rules (important)
1. In Firestore Database click the **Rules** tab.
2. Delete everything in the box.
3. Open the file **`firestore.rules`** from this project (any text editor), copy **all** of it, paste it into the box.
4. Click **Publish**.

These rules mean: only signed-in, active staff can read anything; a teacher can only see and edit **their own class**; once a teacher submits, only the admin can change it; only the admin can manage staff.

### 1.6 Download the service-account key (used once, to create the logins)
1. ⚙ **Project settings → Service accounts** tab.
2. Click **Generate new private key → Generate key**. A `.json` file downloads.
3. Rename it to exactly **`serviceAccountKey.json`** and move it into this project's **`scripts`** folder.
   (It is already git-ignored. Never upload it, email it or share it. Delete it after Part 2.)

---

## PART 2 · On your computer (about 10 minutes)

### 2.1 Install Node.js (one time)
Download the **LTS** version from https://nodejs.org and install it with the default options. Restart the computer if the next step says `npm` is not found.

### 2.2 Open the project in a terminal
1. Unzip `kamala-niketan-winding-off-checklist.zip`.
2. **Windows:** open the unzipped folder, click the address bar, type `cmd`, press Enter.
   **Mac:** right-click the folder → *New Terminal at Folder*.

### 2.3 Install
```
npm install
```
Wait for it to finish (2–3 minutes).

### 2.4 Connect the app to your Firebase project
```
npm run setup:env
```
Go back to the Firebase page from step 1.2, copy the whole `const firebaseConfig = { ... };` block, paste it into the terminal and press Enter. The command finishes by itself and prints 6 lines starting with `VITE_FIREBASE_`. It has created the `.env` file. Keep those 6 lines handy for Part 3.

### 2.5 (Optional) Put in your real teacher names and emails
Open **`scripts/people.json`** in a text editor. It already contains 1 admin and 10 teachers (classes PP1 to PP10) so everything works as it is. To use real names, change the `name` and `email` values, then save. The email is only the sign-in ID; password-reset emails are only delivered if it is a real address.
You can also rename people later from the **Teachers** page inside the app.

### 2.6 Create the 11 logins
```
npm run seed
```
It creates the admin and the 10 teachers, gives each a random password, and writes everything to **`scripts/login-credentials.csv`**. Open that file in Excel. Give each teacher **only their own row**. Then **delete `scripts/serviceAccountKey.json`**.

If a password is ever lost: `npm run seed -- --reset pp3.teacher@kamalaniketan.example` (use that person's email; or `--reset all`). A new password is written to the same CSV file. (Keep the service-account key until you no longer need this, or download a new one when needed.)

### 2.7 Test it
```
npm run dev
```
Open http://localhost:5173 → choose **Admin** → sign in with the admin row from the CSV. Then sign out and try one teacher. Fill and submit a checklist, then look at **Reports**.
Press `Ctrl + C` in the terminal to stop.

---

## PART 3 · Deploy on Vercel (about 15 minutes)

### 3.1 Put the project on GitHub
1. Create a free account at https://github.com, then click **New repository**. Name: `winding-off-checklist`. Choose **Private**. Click **Create repository**.
2. GitHub now shows a page titled **"…or push an existing repository from the command line"** with a line that starts `git remote add origin` and already contains your own address. Keep that page open.
3. In the same terminal, inside the project folder, run these one by one:
```
git init
git add .
git commit -m "Winding-off checklist"
git branch -M main
```
4. Copy the `git remote add origin …` line from the GitHub page, paste it into the terminal, press Enter. Then run:
```
git push -u origin main
```
If Git asks who you are, run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"` with your own details, then repeat the commit.
Your `.env`, the service-account key and the passwords CSV are git-ignored, so they are **not** uploaded.

### 3.2 Import into Vercel
1. Go to https://vercel.com → sign up with GitHub → **Add New… → Project**.
2. Choose **winding-off-checklist** → **Import**.
3. Framework Preset shows **Vite**. Leave build settings as they are.
4. Open **Environment Variables**. Click into the **Key** box and paste the **6 lines** printed in step 2.4 (or open your `.env` file, select everything, copy, paste). Vercel splits them into six variables automatically.
5. Click **Deploy**. After about a minute you get an address like `winding-off-checklist.vercel.app`.

### 3.3 Allow the Vercel address in Firebase
1. Firebase console → **Authentication → Settings → Authorized domains → Add domain**.
2. Add your Vercel domain exactly as shown (for example `winding-off-checklist.vercel.app`, without `https://`).

Open the Vercel address and sign in. You are live. Share that address with the teachers; on a phone they can use **Add to Home Screen**.

---

## Using the app

**Teacher:** My Class → *Start today's checklist* → pick Teacher and Checked by → tick one box per task (Completely / Partially / Needs lot of improvement) → fill Final Teacher Report remarks → choose rating 3 / 2 / 1 → **Submit**. *Save draft* keeps work in progress. After submitting, the checklist locks.
**Admin:**
- **Dashboard**: today's status for all 10 classes. Tap a class to open its checklist.
- **Checklist**: fill or edit any class and any date. To let a teacher fix a submitted checklist, open that class and date and click **Save draft**; this reopens it.
- **Teachers**: add a teacher, rename, change class, deactivate, send a password-reset email.
- **Reports → Class-wise report**: one class, trend chart, section averages, rating split, daily records (click *View* for the full checklist).
- **Reports → Overall class comparison**: all 10 classes side by side, ranking, section heat map, rating mix.
Both reports export to **Excel** and **Print / Save PDF**.

**Scoring:** Completely = 100%, Partially = 50%, Needs lot of improvement = 0%. Score = average across all 36 tasks. The Final Teacher Report rating (3 Excellent, 2 Satisfactory, 1 Needs Improvement) is chosen separately by the person verifying.

**Changing checklist wording:** edit `src/data/checklist.js` and push to GitHub; Vercel redeploys by itself.

---

## If something goes wrong
| What you see | What to do |
|---|---|
| "Firebase is not connected yet" | The 6 `VITE_FIREBASE_*` variables are missing. Locally run `npm run setup:env`. On Vercel add them under Settings → Environment Variables, then **Deployments → ⋯ → Redeploy**. |
| "This account is not set up for the checklist" | The login exists but has no profile. Run `npm run seed` again. |
| "Missing or insufficient permissions" / can't save | The rules were not published. Redo step 1.5 and click **Publish**. |
| `npm run seed` says it can't write to Firestore | Create the database (step 1.4) first. |
| "Incorrect email or password" | Check the CSV; make sure the Admin/Teacher button matches the account type. |
| A teacher entered a wrong submission | Admin: Checklist → choose class and date → correct it, or **Save draft** to reopen for the teacher. |
