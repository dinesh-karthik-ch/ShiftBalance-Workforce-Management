# ShiftBalance

ShiftBalance helps businesses plan shifts with their workers. Managers can organize a team, create shift patterns, publish a weekly roster, review leave and scheduling conflicts, mark attendance, and see reports. Workers can share availability, see assigned shifts, request leave, and follow updates. The website and Android app use the same accounts and data.

Each business has its own workspace. The person who creates it becomes its first manager. Managers add workers and share one-time invitation codes for them to create accounts. An email address currently belongs to one business workspace.

**Website:** [shiftbalance-one.vercel.app](https://shiftbalance-one.vercel.app/).

**Android APK:** [Open the current build on your phone](https://expo.dev/accounts/dineshkarthik_ch/projects/shiftbalance-mobile/builds/47b7aea1-9fcf-4649-ad25-868fac5ffd0d) and tap **Install**.

## Project layout

| Folder | What runs there |
| --- | --- |
| `frontend/` | React and Vite website |
| `backend/` | Express API and MongoDB models |
| `mobile/` | Expo Android app |

The API and MongoDB are shared by both clients. The website can be hosted on Vercel; the API needs its own running service, such as the existing Render service. Vercel hosting for the frontend alone does not deploy the API.

## Run locally

Use Node.js 22.13 or newer, npm, and a MongoDB database. Run the API and website in separate terminals.

1. In `backend/`, run `npm ci`. Create `backend/.env` with your own values:

   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=a_random_secret_at_least_32_characters_long
   FRONTEND_URL=http://localhost:5173
   ```

   Run `npm run dev`. The API responds at `http://localhost:5000/api`.

2. In `frontend/`, run `npm ci`. Create `frontend/.env.local`:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

   Run `npm run dev` and open the URL printed by Vite.

3. In `mobile/`, run `npm ci` and `npm start` for an Expo development preview. The installed APK does not need the preview server. The app uses `https://shiftbalance-api.onrender.com/api` unless `EXPO_PUBLIC_API_URL` is set before building. A phone cannot reach your computer through `localhost`; use its LAN address for local API testing.

The `.env` files are ignored by Git. Keep database credentials and `JWT_SECRET` only on the backend. `VITE_` and `EXPO_PUBLIC_` values are visible in client builds and must never contain secrets.

## Check and build

```powershell
cd backend
npm run test:api

cd ../frontend
npm run lint
npm run build

cd ../mobile
npx expo export --platform android
```

The `preview` profile in `mobile/eas.json` builds an installable Android APK:

```powershell
cd mobile
npx --yes eas-cli@latest build --platform android --profile preview
```

Version 1.0.6 has Android version code 7. Increase `android.versionCode` in `mobile/app.json` for each later installable update. The APK contains the code from its build; changing the website does not update an installed APK.

## Deploy the current update

The website was deployed from the local `frontend/` files to the `shiftbalance` Vercel project, before pushing to GitHub. Its Production environment has `VITE_API_URL=https://shiftbalance-api.onrender.com/api`. The Vite build output is `dist`; `frontend/vercel.json` handles direct visits to app routes. To deploy later local changes, link the folder to that existing project and run `npx --yes vercel@latest --prod`. The local `.vercel` settings folder is ignored by Git.

The updated API cannot be uploaded from a local folder to the existing Git-backed Render service: Render's manual deploy uses a commit in its linked repository. Push the repository before updating that service. Until the backend is updated, new business accounts and invitations on the deployed website may fail.

1. **Back up the live MongoDB data.** On its first start, the updated API groups preexisting records into a legacy business workspace and updates the shift-pattern index. Keep the existing MongoDB connection and `JWT_SECRET` so existing accounts remain usable.
2. Push this repository. Deploy the updated `backend/` code to the **existing Render web service**. Its root directory should be `backend`, build command `npm ci`, and start command `npm start`. Keep `MONGODB_URI` and `JWT_SECRET` configured there. Check the Render logs for a successful MongoDB connection and startup.
3. Add the Vercel production URL's exact origin (no trailing slash) to Render's `FRONTEND_URL` and save and deploy. Separate multiple allowed origins with commas if the older Netlify site still needs API access. Test sign-in, business creation, an invitation, and the website's Android download button on the deployed domain.

The QR on the landing page opens the website's Android section, so it can remain the same when the APK link changes. It uses the current site URL by default. If you use a permanent custom domain or want preview deployments to show the production QR, set `VITE_PUBLIC_SITE_URL` to that full URL in Vercel and redeploy. Print the QR only after that URL is final. When you make another APK, update the build link in `frontend/src/AndroidDownload.jsx` and this README.

## Notes

This project was made as a Software Engineering project. It has no open-source license attached. The APK is shared through Expo internal distribution, not the Google Play Store.
