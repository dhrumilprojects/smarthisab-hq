# HQ release notes

The version in use is shown at the bottom of the sidebar. Newest release first.

## 1.8.0 (14 Dec 2026)

### New

- **Automatic push for new users who haven't started** (SMA-112). New users who still haven't added an expense or a client payment about a day after sign-up now get one push, once, at 10:05 AM or 7:05 PM. It's in their app language. It suggests adding a first project, or a first expense if they already have a project. Users marked Do not contact never get it. Nobody in HQ needs to send it.
  - It shows in the Push page history as **New, nothing added (auto)**, sent by **Automatic**, with opens counted like any other push.
- **Did it work?** A new section on the Push page compares users who got the push with a held-back 20% who passed the same checks but got nothing. For each group it shows the share who added an expense or payment, and the share who added anything, in the 24 hours after the planned send time. Results start after the first send and need at least 20 held-back users before they mean much.

### Known issues

- Tapping the push opens the app's Home screen, not New Project or Add Expense. The next app update fixes this (SMA-113). Results from before that update may make the push look a little weaker than it is.
- Only users who allowed notifications can get the push. Many brand-new users haven't yet, so the groups may stay small at first.

## 1.7.2 (14 Dec 2026)

### Fixed

- **Active users count everything users add, not only expenses** (SMA-110). Until now, HQ treated a user as active only on days they added an expense. Paying a bill, recording a client payment, or adding a project, vendor or labourer didn't count, so people who use the app every day to pay vendors could show as inactive. Now any of these counts. This changes:
  - the active-user cards on the Dashboard
  - the Added records rows on the Users page (3+ days, 2 days, 1 day) and the same groups on the Push page
  - Opens, doesn't log and Inactive 7+ days, which now mean the user added nothing at all
  - the records, days active and usual time of entry in a user's Activity tab

  Expect the active numbers to go up a little. Not activated still means the user has never logged an expense.

### Known issues

- A user's activity log doesn't list bills paid yet, so the record count above it can be higher than the entries shown.
- Days a user opened the app can be undercounted after they reinstall the app or use a second phone (SMA-111, needs an app update).

## 1.7.1 (14 Dec 2026)

### Fixed

- **Paid amounts in the downloaded report** (SMA-109). When a bill had an advance and also payments recorded against it, the report left out the advance, so it showed less paid and more still to pay than the user sees in the app. Paid now counts the advance plus every payment, the same as the app. This also corrects Paid out, Still to pay, Cash in hand and Paid out in last 7 days on the Summary sheet.

## 1.7.0 (14 Dec 2026)

### New

- **What's new in Hinglish and English** (SMA-108). On the What's new page, each slide now has an English title and text next to the Hinglish ones, and the button has an English label too. Users who picked English in the app see the English text. Everyone else sees the Hinglish. The Hinglish text is still required; the English is optional, and if you leave it empty, English users see the Hinglish instead.

### Known issues

- The English text only shows in app version 2.0.0 or later, which isn't in the Play Store yet. Until then, everyone sees the Hinglish text.

## 1.6.1 (10 Dec 2026)

### New

- **What users have recorded** (SMA-105). A new section on the Dashboard, under the user counts. It shows the total money users have logged as expenses, client payments received, bills paid to vendors and labour, and project value, each with how many entries make it up. It also shows total actions (projects, expenses, payments, vendors and labourers added), expenses and actions added this month, and how many vendors and labourers users have added. HQ staff accounts are left out.
- **App language** (SMA-103). The Users page has a Language column, Hindi (Hinglish) or English, and App language options to show only users of one language. On the Push page you can send a push only to users of one language. Users on older app versions count as Hindi (Hinglish).

### Known issues

- Push history doesn't show which language a push was sent to.

## 1.6.0 (9 Dec 2026)

### New

- **Upload a slide image** (SMA-102). On the What's new page, each slide has an Upload image button next to its image link. Pick an image (up to 1 MB) and HQ uploads it and fills in the link for you. You no longer need to upload it somewhere else first.

### Known issues

- Image uploads stop working on 8 Jan 2027 unless the storage settings are updated before then. After that date, uploaded images also stop showing in the app.

## 1.5.0 (9 Dec 2026)

### New

- **What's new page** (SMA-90). A new What's new item in the sidebar. Admins write the short slides the app shows once after users update it: a title, text and an optional image per slide, which app version it's for, and an optional button that opens a screen in the app. Save it as a draft, then press Go live once that app version is in the Play Store. Archive it when it's no longer needed. Support and sales can view but not edit.
- **Opened the app on 3+, 2 and 1 days** (SMA-84). The Dashboard shows how many users opened the app on 3 or more, 2, or 1 of the last 14 days, next to the existing counts for logging expenses. The Users page has matching filters.
- **Search users** (SMA-99). Find a user on the Users page by name or email.
- **Who saw each What's new** (SMA-101). Open a live or archived announcement to see how many users were shown it, how many tapped its button and how many closed it, plus a list of those users with the slide they were on.

### Changed

- **Users page filters are easier to use** (SMA-91, SMA-92, SMA-93, SMA-95, SMA-96, SMA-98). Filters are grouped into tabs: View, Logged expenses, Opened the app and Needs attention. Each tab has one row of options. The selected filter is filled in green, each filter shows its count, and filters with no users are dimmed. The line under the page title says which filter is on and how many users it shows.
- **My follow-ups stands out when some are due** (SMA-94), with an amber count.

### Fixed

- **Rent bills in the report export** now show the vendor as the payee instead of a blank (SMA-74).
- **The users table no longer gets cut off** on the right. It scrolls sideways instead (SMA-97).

### Known issues

- What's new slides only show on app 1.10.0 or newer. For a slide to show, its "From app version" must be 1.10.0 or later.
- Who saw each What's new only counts users on app 1.10.0 or newer.
- "Opened the app" counts only include users on app 1.8.0 or newer.

## 1.4.0 (6 Dec 2026)

### New

- **Push page** (SMA-69). A new Push item in the sidebar. Admins can write a push and send it to everyone or to one group of users: Active (3+ days), 2 days, 1 day, Opened today, Opened in 7 days, Opens but doesn't log, or Stopped opening 7+ days. Before sending, you can see the list of users who will get it. Users marked "Do not contact" are left out.
- **Push history** (SMA-69). Everyone can see each push that was sent, who it went to, how many phones got it and how many people opened it.
- **Last opened** (SMA-70). A new column on the Users table shows when each user last opened the app ("Today", "Yesterday", "5 days ago") and which app version they were on. The user's Activity tab shows the same.
- **App-open filters** (SMA-70). New filters on the Users page: Opened today, Opened in 7 days, Opens but doesn't log, and Stopped opening 7+ days.
- **Download all sign-ups as CSV**. Admin only. On the Users page. Gives every user's email, name, phone and sign-up date.

### Known issues

- Last opened only shows for users on app 1.8.0 or newer. Other users show "Not tracked".
- The app version only shows once users install app 1.9.0.
- Push opens are only counted for users on app 1.9.0 or newer.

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
