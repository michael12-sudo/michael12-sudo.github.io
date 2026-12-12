# Micheale Zeray — Cybersecurity Portfolio (Supabase OTP-ready)

This ZIP contains the full portfolio website at the ZIP root, so upload the files inside it directly to the root of your GitHub Pages repository. It includes Supabase email OTP authentication code and an optional private-notes feature.

## 1. Configure Supabase before testing login

1. Open your Supabase project.
2. In Project Settings / API, copy the Project URL and the browser-safe publishable key (or legacy anon/public key). Never use a `service_role` or secret key in this public website.
3. Edit `auth-config.js` and replace both placeholder strings with your actual values. Commit that edited file to GitHub. Do not upload the placeholder version over your configured file later.
4. In Supabase Authentication settings, enable the Email provider. The email template must include the six-digit OTP variable, commonly `{{ .Token }}`.
5. In Authentication URL Configuration, set Site URL to `https://michael12-sudo.github.io` and add it to allowed redirect URLs if required.
6. In Supabase SQL Editor, run `supabase-setup.sql` if you want the private notes feature. This SQL does not create Supabase Auth accounts; Supabase Auth creates users during OTP sign-up.

## 2. Upload to GitHub Pages

1. Download and extract this ZIP.
2. Open https://github.com/michael12-sudo/michael12-sudo.github.io.
3. Choose Add file → Upload files. Upload the files directly from this extracted folder into the repository root (not a nested `cybersecurity-portfolio` folder).
4. Upload `index.html`, `auth.js`, `script.js`, `style.css`, `micheale-profile.jpg`, `cyber-hero.png`, `supabase-setup.sql`, and `README.md`.
5. Upload `auth-config.js` only after adding your real project values. If your GitHub version is already configured, keep that configured file and do not overwrite it with this ZIP's placeholder file.
6. Commit changes. Wait for GitHub Pages to deploy, then open the website and press Ctrl+Shift+R.

## 3. Test

1. Choose Create account and enter your display name and email.
2. Click to request a code; check your inbox and spam folder.
3. Enter the six-digit code.
4. Sign out and sign in again; refresh to verify session restoration.
5. If no email arrives, check Supabase Authentication logs, email template settings, rate limits, and SMTP delivery configuration. Supabase's default email service can have sending limits; custom SMTP may be needed for reliable delivery.

## Contact form

The contact form requires a Web3Forms access key. Replace `YOUR_WEB3FORMS_ACCESS_KEY` in `index.html` with your own key and test delivery. It is not active until configured.

## Security and limitations

- `auth-config.js` contains placeholders in this download and must be configured by you.
- Never commit Supabase secret/service-role keys, SMTP passwords, or private API secrets.
- Email OTP verifies inbox access; it is not SMS/Twilio OTP.
- The included `supabase-setup.sql` is for private notes, not account registration.
- Real account creation is only confirmed after you configure your Supabase project and successfully complete an end-to-end test.
