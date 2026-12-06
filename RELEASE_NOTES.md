# HQ release notes

The version in use is shown at the bottom of the sidebar. Newest release first.

## 1.4.0 (6 Dec 2026)

### New

- **Push page** (SMA-69). A new Push item in the sidebar. Admins can write a push and send it to everyone or to one group of users: Active (3+ days), 2 days, 1 day, Opened today, Opened in 7 days, Opens but doesn't log, or Stopped opening 7+ days. Before sending, you can see the list of users who will get it. Users marked "Do not contact" are left out.
- **Push history** (SMA-69). Everyone can see each push that was sent, who it went to, how many phones got it and how many people opened it.
- **Last opened** (SMA-70). A new column on the Users table shows when each user last opened the app ("Today", "Yesterday", "5 days ago") and which app version they were on. The user's Activity tab shows the same.
- **App-open filters** (SMA-70). New filters on the Users page: Opened today, Opened in 7 days, Opens but doesn't log, and Stopped opening 7+ days.
- **Download all sign-ups as CSV**. Admin only. On the Users page. Gives every user's email, name, phone and sign-up date.

### Known issues

- Last opened only shows for users on app 1.8.0 or newer. Other users show "Not tracked".
- The app version only shows once users install app 1.8.5.
- Push opens are only counted for users on app 1.8.5 or newer.

## 1.3.0 (1 Dec 2026)

### New

- **Send push** (SMA-67). Admin only. In the user panel, next to Download report. Write a title and a message, and it goes as a notification to every phone the user is signed in on. You'll see "Sent to N phones" once it's done.

### Known issues

- Most users show "No push: needs the new app with notifications on" for now. Push works only for users on the next app version (with SMA-66) who have allowed notifications.

## 1.2.0 (19 Nov 2026)

### New

- **Download a user's report as Excel** (SMA-46, SMA-47). Admin and sales only. In the user panel, or the download icon on each row of the Users table. The file covers all entries till the download date:
  - **Summary:** one row per project with quotation, received from client, spent, paid out, still to pay and **cash in hand** (red with a minus sign when negative). Two extra columns show what was received and paid out in the last 7 days. Totals are formulas over the other two sheets.
  - **Expenses:** every expense with its date, category, vendor or labourer, amount, paid, last paid on, to be paid and status (Paid, Part paid, Unpaid). Possible duplicates (same project, payee, amount and date) are flagged.
  - **Income:** every client payment with its date.
- **Copy WhatsApp message.** In the user panel, next to Download report. Copies a short per-project summary to paste into WhatsApp.

### Fixed

- The sidebar and header stay in place, and only the page content scrolls.
- The Dashboard no longer scrolls into empty white space below the page.

### Known issues

- When an expense has both an advance and later payments, the report counts only the payments (the app's People tab rule). The app's project screen adds the advance too, so its Paid till now and Cash balance can differ from the report.

## 1.0.0 (19 Nov 2026)

First versioned release. Everything HQ had at that point:

- **Sign-in:** Google accounts on the HQ whitelist only, with admin, sales and support roles.
- **Dashboard:** total, new, trial and paid users, signups per day, trials ending soon, and Active, 2-day and 1-day user counts.
- **Users:** every app user, 25 per page, with subscription and CRM stage. Filters for Active, 2-day, 1-day, Inactive, Not activated and Trial ending. Admins can delete users.
- **User panel:** details, activity log, stage, owner, tags, follow-up date and notes, with Log a contact and a My follow-ups filter.
- **Activity:** a live feed of what all users do in the app.
- Hosted on Firebase Hosting.
