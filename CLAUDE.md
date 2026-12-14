# Smart Hisaab HQ

Internal web app for the Smart Hisaab team: analytics, ticketing and CRM.
The mobile app lives in `../smart-hissab` (Expo + React Native + Firebase).

## Stack

React + TypeScript + Vite · Tailwind CSS v4 · Firebase (for now) · TanStack Query · Zod

## Commands

- `npm run dev`: dev server
- `npm run build`: type-check and build
- `npm run lint`: lint

Firebase config lives in `.env` (see `.env.example`).

## Styling

- Use Tailwind classes only. No CSS files, CSS modules or other CSS libraries.
- Inline `style` only for values computed at runtime (e.g. chart bar heights).
- Theme changes go in `src/index.css` with `@theme` (no `tailwind.config.js`).

## Auth

- Google sign-in only. HQ shares the Firebase project with the mobile app, so sign-ups can't be disabled project-wide.
- Access is a whitelist: a Firestore doc at `hq_users/{lowercase email}` with `{ role: 'admin' | 'support' | 'sales' }`.
- Accounts not on the whitelist are signed out right away.
- Roles: `admin` and `sales` can edit CRM data (stage, owner, tags, follow-up, notes); `support` can only view it. Only `admin` can delete users.
- Firestore rules and composite indexes for HQ live in the mobile repo, in `../smart-hissab/firestore.rules` and `../smart-hissab/firestore.indexes.json` (one ruleset for the shared project). Any new collection or multi-field query HQ uses needs an entry there, plus a test in `../smart-hissab/firestore-tests/`.

## Data layer

The database may change later, so the UI must never depend on Firebase.

**Flow:** pages → hooks (TanStack Query) → repo → Firebase

```
src/
  data/
    types.ts          # business types (Ticket, Customer)
    tickets.ts        # repo interface
    firebase/         # Firebase implementations
    index.ts          # picks the implementation
  auth/               # login, logout, current user + role
  components/
    ui/               # shared, data-free: Button, Badge, Avatar, Chip, Input, Select, Textarea, Table, Pagination, Popover, SidePanel, Tabs
    layout/           # page shells: AppLayout, Sidebar
  features/
    users/            # UsersPage, UsersTable, useUsers
    tickets/          # one folder per feature: its pages, components and hooks
```

- Only `src/data/firebase/` and `src/auth/` import `firebase`.
- `scripts/` holds standalone Node analytics scripts that use `firebase-admin`. They are read-only and are never imported by the app.
- Pages use hooks only, never repos or Firestore.
- Return plain objects, `Date`s and string IDs. Never Firebase types.
- Filters are plain objects (`{ status: 'open' }`). Pagination uses a string `cursor`.
- Real-time updates use `subscribe(filter, callback) => unsubscribe`.
- Sensitive writes go through Cloud Functions.
- HQ reads the app's collections but writes only its own: `crm_contacts/{userId}` (stage, owner, tags, follow-up, last contacted) and its `notes` subcollection. No doc means stage New.
- HQ also writes `announcements/{id}`: the What's new slides the app shows after an update (admins only). The app reads only `status: 'live'` ones, with the same fields, in `lib/announcements.ts`. Button routes in `features/announcements/announcementLabels.ts` must match `CTA_ROUTES` in the app's `lib/whats-new.ts`. Slide images are uploaded to Firebase Storage under `announcements/images/`; the Storage rules are in `../smart-hissab/storage.rules` (test mode until 8 Jan 2027). The app records who saw each one in `announcements/{id}/viewers/{userId}` (`result`: `cta`, `close` or null); HQ only reads it.
- Push history lives in `push_campaigns/{pushId}` with a `recipients/{userId}` subcollection. Only Cloud Functions write it (`hqSendPush`, `hqSendPushCampaign`, `sendActivationPushes` for the automatic push to new users with audience `activation_24h`, and `markPushOpened` when a user taps a push); HQ only reads it.

## Components

Build small to big: a few solid `ui/` pieces, then feature components made from them.

- `components/ui/` never imports hooks, repos or business types. Data comes in as props, actions go out as callbacks.
- Keep props few and simple. Pass content as `children` instead of adding a prop per variation.
- Styles live inside the component. For differences, add a small variant prop (`variant="danger"`), don't override classes from outside.
- Every data view handles loading, error, empty and data.
- Copy-paste is fine once. Move to `ui/` when a second feature needs it.
- Code used by one feature stays in its `features/` folder.

## Commits

One-line messages with a prefix:

- `feat:` new feature
- `enhancement:` improvement to something that exists
- `fix:` bug fix

## Workflow

Every change, however small, goes through a Linear issue and a PR. This is a standing request to commit and open PRs, so don't wait to be asked.

1. **Linear issue first.** Find the matching issue in Linear (search before creating). If there is none, create one in the SMA team with a short description, then work against it.
2. **Branch from `development`**, named `<type>/SMA-<n>-<short-slug>` (e.g. `feature/SMA-70-last-opened`, `fix/SMA-74-report-rent-payee`).
3. **Commit when the work is done**, with a one-line message ending in the issue ID: `fix: show the vendor as payee for rent bills (SMA-74)`.
4. **Push and open a PR into `development`** (never `main`) with `gh pr create --base development`. Link the Linear issue in the PR body.
5. Don't merge the PR.

## Releases

- The version lives in `package.json` only and shows in the sidebar.
- **The version number comes from Linear, never from git history.** Each issue in a release carries an `HQ x.y.z` label. Read the labels on the issues going out and use that version. If they disagree or are missing, ask before bumping.
- Every release adds an entry at the top of `RELEASE_NOTES.md` (New, Fixed, Known issues), written for the HQ team, not developers.
- Release steps: bump with `npm version <x.y.z> --no-git-tag-version`, update the notes, commit both as `release: vX.Y.Z`, then `npm run deploy`.

## Keep it simple

- Build only what's needed now.
- Create a variable only when it's needed.
- Use plain objects and arrays. Use `Map`, `Set` or classes only for a real reason.
- Follow good design principles, but keep the code simple and readable.
