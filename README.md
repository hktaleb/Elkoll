# Elkoll

## Project description
Elkoll is a web app that shows Swedish hourly electricity prices and helps households run their appliances at the cheapest hours. It works on mobile (bottom menu) and desktop (sidebar). It was built for the course DH2642 (Interaction Programming and the Dynamic Web) at KTH.

- Live app: https://elkoll-73ca6.web.app

**Data sources (web APIs)**
- Day-ahead electricity prices from [elprisetjustnu.se](https://www.elprisetjustnu.se) (Nord Pool data, 15-minute prices averaged per hour). Today, tomorrow (published around 13:00) and any earlier day back to 1 Nov 2022.
- Weather (now and per hour, today and tomorrow) from [Open-Meteo](https://open-meteo.com)
- Postcode to place from [Zippopotam.us](https://zippopotam.us), used to find the price area when an account is created

**Tech stack:**
React, Redux Toolkit, React Router, Recharts (third-party chart component), Vite, Firebase Authentication, Cloud Firestore and Firebase Hosting.

**Third-party component (user-visible):** [Recharts](https://recharts.org) draws the hourly price chart on the Start page. It is used in `src/views/PriceChartView.jsx` (`ComposedChart`, `Bar`, `Line`, `Tooltip`, `ReferenceLine`).

**Architecture:**
Model / View / Presenter.
- The **model** (`src/model`): every file ends in `Model` or `Service`. `*Model.js` files hold the application state (Redux slices, the store) and pure model logic (prices, dates, theme, municipalities). `*Service.js` files talk to the web APIs and to Firebase (authentication and Firestore persistence); they contain no React or Redux. Presenters never import a service directly, only the `*Model.js` files.
- **Presenters** (`src/presenters`) read the state, derive what to show and pass props and callbacks to the views. Presenters build the finished parts and give them to the layout views.
- **Views** (`src/views`) only render the props they get and fire custom events (`onSomething`). No view imports anything from the model.
- **Persistence:** logged in, appliances, runs, settings and the household are saved in Firestore and followed live with `onSnapshot`. Logged out, the location, theme and language are kept in localStorage.

## Setup
Requires Node.js (version 18 or later).

```
npm install
npm run dev
```

Then open the address Vite shows (http://localhost:5173). `npm run build` makes a production build in `dist`, and `firebase deploy` publishes it to Firebase Hosting.

## Features
**Start**
- Price chart per hour with the cheapest hour, the most expensive hour and hours above the user's price threshold marked (colour plus text legend)
- Wind and clouds per hour under the chart, and a weather card
- Today / Tomorrow. Before tomorrow's prices are published, an estimate is shown (dashed bars) with a "tell me when the prices are released" button
- Compare today with yesterday, last week, a month ago or any chosen date (calendar), with averages, difference and cheapest windows
- Cheapest 2-hour window, the price right now and when the price changes
- Municipality search with suggestions (works the same on mobile and desktop, also with the arrow keys): the price area (SE1–SE4) follows from the municipality (for the 17 municipalities split by an area border the user picks the area)

**Appliances** (account needed)
- Add, edit and remove appliances (with undo)
- Best time today (or tonight/tomorrow) and the saving for each appliance, with a small price curve
- Log a run: the best time, or an own start time and length. Warning if the run is above the price threshold. Undo after logging

**Savings** (account needed)
- Saved kronor this month compared with last month, number of runs, own average price
- Saved per month (chart) and a month picker
- Comparison with other users in the same price area (live average)
- The household's savings per member
- Latest runs (all runs of a chosen earlier month)

**Settings**
- Account: create account, log in, log out, forgot password, delete account (confirmed with the password; all data is removed)
- Location (postcode or municipality)
- Price threshold and "warn about expensive runs"
- Theme: light, dark or system
- Language: Swedish or English
- Household: share a code, ask to join another household, the owner approves or declines, leave the household
- Everything is saved automatically, with a visible save status

**Usability**
- Loading states (spinner and status in the page header), error messages with "try again"; if the price API fails, sample prices are shown with a "Demo data" badge and a "try again" button
- Feedback after every action (toasts) and undo for actions that remove or add data
- The current page is marked in the menu (icons and text, on mobile too). Dialogs close with Esc, the close button or a click outside
- Pages that need an account open the login dialog and explain why

## User evaluation
- Hi-fi prototype in Figma ("Prototyp 2.0") that the app follows
- Prototype evaluation: two users tested the prototype; their feedback and our changes are documented with before and after pictures
- Formative evaluation: two users tested the finished app; their feedback and our changes are documented with before and after pictures

## Project file structure
- `index.html` – entry HTML
- `vite.config.js` – build configuration
- `firebase.json` – Firebase Hosting configuration (single-page app rewrite)
- `src/index.jsx` – mounts the app with the Redux Provider and the Router
- `src/App.jsx` – root component: sidebar, top bar, routes, bottom menu, dialogs and toasts
- `src/styles.css` – colours, fonts and layout from the prototype, responsive layout and the dark theme

**`src/i18n` – language**
- `language.js` – `t()` that returns a text in the chosen language, plus month and weekday names
- `en.js` – the English texts (the Swedish text is the key)

**`src/model` – application state and data**
- `storeModel.js` – Redux store; starts the Firebase listeners when the user logs in
- `firebaseService.js` – Firebase setup (Auth and Firestore)
- `authModel.js`, `authService.js` – logged-in user, login/signup/logout/delete account, toasts
- `profileService.js` – the user's profile and settings in Firestore
- `settingsModel.js` – price threshold, warnings, theme and language
- `themeModel.js` – resolves "system" to light or dark
- `locationModel.js`, `municipalitiesModel.js`, `postcodeService.js` – municipality, postcode and price area
- `apiService.js` – one helper that calls a web API and checks the answer (used by the three API services)
- `pricesModel.js`, `pricesService.js` – prices (today, tomorrow, estimate, compare)
- `priceLogicModel.js` – pure price functions (cheapest window, extremes, average, run cost, estimate)
- `dateModel.js` – dates for comparing and the calendar
- `weatherModel.js`, `weatherService.js` – weather from Open-Meteo
- `appliancesModel.js`, `appliancesService.js` – the user's appliances
- `runsModel.js`, `runsService.js` – logged runs and the live average in the price area
- `householdModel.js`, `householdService.js` – household, members, join requests and household savings

**`src/presenters`**
- `StartPresenter.jsx`, `AppliancesPresenter.jsx`, `SavingsPresenter.jsx`, `SettingsPresenter.jsx` – the four pages
- `LogRunPresenter.jsx`, `EditAppliancePresenter.jsx` – the appliance dialogs
- `AuthDialogPresenter.jsx` – login and create-account dialogs
- `SidebarPresenter.jsx`, `BottomNavPresenter.jsx` – menus (desktop and mobile)
- `RequireLoginPresenter.jsx` – pages that need an account
- `ToastPresenter.jsx` – shows toasts and runs "undo"
- `ThemePresenter.jsx`, `LanguagePresenter.jsx` – theme and language for the whole app

**`src/views`**
- Page layouts: `StartView.jsx`, `AppliancesView.jsx`, `SavingsView.jsx`, `SettingsView.jsx`
- Navigation: `SidebarView.jsx`, `BottomNavView.jsx`, `navItemsView.js` and `navIconsView.jsx` (menu data and icon shapes shared by both menus), `LogoView.jsx`, `PageHeaderView.jsx`
- Start: `LocationView.jsx`, `PriceChartView.jsx`, `PriceChartLoadingView.jsx`, `CompareChipsView.jsx`, `CompareSummaryView.jsx`, `DatePickerView.jsx`, `EstimateNoticeView.jsx`, `CheapestWindowView.jsx`, `WeatherView.jsx`, `CurrentPriceView.jsx`, `StatusView.jsx`, `LoadingStatusView.jsx`
- Appliances: `ApplianceListView.jsx`, `BestTimeView.jsx`, `AddApplianceView.jsx`, `LogRunDialogView.jsx`, `EditApplianceDialogView.jsx`
- Savings: `MonthPickerView.jsx`, `KpiCardView.jsx`, `MonthlySavingsView.jsx`, `ComparisonView.jsx`, `RecentRunsView.jsx`
- Settings: `AccountCardView.jsx`, `LocationSettingView.jsx`, `ThresholdView.jsx`, `AppearanceView.jsx`, `HouseholdView.jsx`, `SaveStatusView.jsx`, `JoinHouseholdDialogView.jsx`, `DeleteAccountDialogView.jsx`
- Account: `LoginDialogView.jsx`, `SignupDialogView.jsx`
- `ToastView.jsx` – short message with an optional "undo" button
