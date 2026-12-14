# Connie's Beauty_Gh – Dashboard setup

## Files (keep them all in ONE folder)
index.html, style.css, script.js, config.js, submissions.js, dashboard.html, dashboard.css, dashboard.js, intro.js

- Applicants use **index.html**.
- The CEO opens **dashboard.html** (bookmark it) and enters the PIN.
- Set a private PIN in **apps-script.gs** (`PIN`) before deploying the script. Do not use `1234` and do not put the PIN in `config.js`.

## Two ways it can run

### A) Without setup – form only on this device
The form saves a local copy in the browser where it is filled. It will not sync to other
devices. The dashboard stays locked until shared storage is connected, so private
application details are not exposed through a PIN embedded in the public website.

### B) With Google Sheets – every phone and computer (recommended, free)
Every submission from any device lands in one Google Sheet, shows on the dashboard,
and the CEO gets an email automatically.

1. Go to https://sheets.google.com and create a new blank sheet named "Connie's Admissions".
2. Menu **Extensions > Apps Script**.
3. Delete the sample code, paste in the full contents of **apps-script.gs**.
4. At the top of that code, replace `CHANGE_ME_TO_A_PRIVATE_PIN` with a private PIN (and check `CEO_EMAIL`). This PIN is checked by the server before it returns any applications.
5. Click **Deploy > New deployment**, gear icon > **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy**, then **Authorize access** (Google will ask permission to use the sheet and send email).
6. Copy the **Web app URL** (ends with /exec).
7. Open **config.js** and paste it: `CLOUD_URL: "https://script.google.com/macros/s/.../exec"`
8. If you change apps-script.gs later: **Deploy > Manage deployments > edit > New version**.

## Hosting
Put the folder on a free host (Netlify Drop, GitHub Pages, Cloudflare Pages) so applicants can
open the link on their phones. Opening the files straight from a computer folder only works on that computer.

## Good to know
- With Google Sheets connected, the server returns the application list only after the CEO
  enters the correct PIN. The public form can still send new applications to the sheet.
- The applicant photo is kept on the device where the form was filled, not in the Google Sheet.
  The dashboard shows it only on that device.
- A form is counted as submitted when the applicant presses **Submit application**, **Save as PDF**,
  or one of the Send buttons. Pressing again with the same form number updates the same record.
