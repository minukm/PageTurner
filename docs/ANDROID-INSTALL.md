# Install PageTurner on Android

PageTurner is a **web app with a server** (search APIs). The phone needs a **URL** that stays online—not files copied to the phone alone.

You can install it in two ways:

---

## Option A — Install from Chrome (easiest, no APK)

Best after the app is on a **public HTTPS** URL (e.g. [Vercel](https://vercel.com)).

1. Deploy this project (push to GitHub → import in Vercel → deploy).
2. On your phone, open the **https** link in **Chrome**.
3. Menu **⋮** → **Install app** or **Add to Home screen**.

You get a full-screen icon like a normal app. Book data still comes from your deployed server.

---

## Option B — Install an APK (Android app package)

The repo includes a **Capacitor** shell: an APK that opens your PageTurner URL in a native window.

### What you need

- **A URL** for PageTurner (Vercel URL recommended, or home Wi‑Fi IP while the PC runs `npm run dev:phone`).
- **Android Studio** (to build the APK once): [developer.android.com/studio](https://developer.android.com/studio)

### Steps

1. Copy `.env.capacitor.example` to `.env.capacitor` and set your URL:

   ```env
   CAPACITOR_SERVER_URL=https://your-project.vercel.app
   ```

2. Install dependencies and sync Android:

   ```powershell
   cd "d:\work_dsk\Delmiaworks - 2026\Projects\Cursor App1.0\PageTurner"
   npm install
   npm run cap:sync
   ```

3. Open the Android project:

   ```powershell
   npm run cap:android
   ```

4. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

5. Copy the APK from  
   `android/app/build/outputs/apk/debug/app-debug.apk`  
   to your phone (USB, email, Drive) and open it to install.  
   You may need **Install unknown apps** allowed for your file manager.

### Home Wi‑Fi only (no deploy)

1. On PC: `npm run dev:phone` (keep it running).
2. In `.env.capacitor`: `CAPACITOR_SERVER_URL=http://YOUR-PC-IP:3000`
3. Re-run `npm run cap:sync`, rebuild APK.

The app only works while the PC is on, on the same Wi‑Fi, with the dev server running.

---

## Why there is no “offline-only” APK

Discovery uses `/api/discover` on your Next.js server. A standalone APK without a server would not search books unless the whole backend were rebuilt into the phone app—which this MVP does not do.

**Recommended path:** deploy to Vercel (free tier) → Option A or Option B with that HTTPS URL.