# Piggy Bank (HKD)

An Apple-authentic iOS 26 Hong Kong Dollar (HKD) physical savings tracker built with React Native and Expo. Designed around native iOS 26 Liquid Glass materials, SF Symbols, tactile haptics, and effortless cash-and-coin counting.

---

## Features

- **Physical HKD Denomination Tracking**
  - Dedicated counters for all circulating Hong Kong banknotes (`$10`, `$20`, `$50`, `$100`, `$500`, `$1000`) and coins (`$0.1`, `$0.2`, `$0.5`, `$1`, `$2`, `$5`).
  - Instant real-time balance calculation with persistent local storage via `AsyncStorage`.
  - Switchable **List** and **Grid** layouts plus customizable denomination sorting.

- **Native iOS 26 Liquid Glass & UIKit Design**
  - Floating Liquid Glass tab bar (`expo-router/unstable-native-tabs`) with edge-to-edge scrolling via `useSafeAreaInsets`.
  - Translucent `GlassView` (`expo-glass-effect`) balance header card with live light/dark appearance switching.
  - Native SF Symbols (`expo-symbols`) and tactile feedback (`expo-haptics`).

- **Transaction & Edit History Logs**
  - Automatic logging whenever banknote or coin counts are updated.
  - Filter history by **Past 1 Month** or **All Time**, with full support for editing or deleting individual log entries while keeping the total balance synchronized.

- **Customizable Local Savings Reminders**
  - Built-in local notifications (`expo-notifications`) defaulting to `off`, with configurable frequency (`Off`, `Daily`, `Weekly`, `Monthly`), day/date selection, and a native iOS spinner time picker.

- **Bilingual Support**
  - Instant switching between **English** and **Traditional Chinese (繁體中文)** across the entire interface.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React Native, Expo SDK, Expo Router |
| **iOS 26 Native UI** | `expo-glass-effect`, `expo-symbols`, `expo-haptics`, `unstable-native-tabs` |
| **State & Storage** | React Context API, `@react-native-async-storage/async-storage` |
| **Notifications & Pickers** | `expo-notifications`, `@react-native-community/datetimepicker` |
| **CI/CD & Packaging** | GitHub Actions (`macos-latest` Xcode archive workflow) |

---

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── build-ipa.yml        # Automated macOS unsigned .ipa build workflow
├── assets/
│   └── images/
│       └── icon.png             # 1024x1024 Liquid Glass app icon
├── src/
│   ├── app/
│   │   ├── _layout.tsx          # Root Stack wrapped in PiggyProvider
│   │   └── (tabs)/
│   │       ├── _layout.tsx      # Native iOS 26 Liquid Glass tab bar
│   │       ├── index.tsx        # Home balance card & HKD steppers
│   │       ├── logs.tsx         # Edit history logs & filter modal
│   │       └── settings.tsx     # Inset-grouped preferences & reminders
│   └── context/
│       └── PiggyContext.tsx     # Shared state, persistence, logs, i18n & notifications
├── app.json                     # Expo & iOS bundle configuration
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- An iPhone running iOS 26 with **Expo Go** (for live development) or a sideloading tool (for `.ipa` installation)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Hi-Jumbo/piggy-bank.git
   cd piggy-bank
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Expo development server:**
   ```bash
   npx expo start
   ```
   Scan the QR code with your iPhone Camera to launch the app inside Expo Go.

---

## Building an Unsigned iOS `.ipa`

This repository includes a GitHub Actions workflow (`.github/workflows/build-ipa.yml`) that compiles a release Xcode archive on a macOS runner and exports an unsigned `.ipa` without requiring an Apple Developer account during the build phase.

1. Open the **Actions** tab in this GitHub repository.
2. Select **Build Unsigned IPA** from the left sidebar.
3. Click **Run workflow** → **Run workflow**.
4. Once complete (~5 minutes), open the workflow summary and download **`PiggyBank-unsigned-ipa`** from the **Artifacts** section.
5. Extract `PiggyBank-unsigned.ipa` and sign/install it onto your iPhone using your preferred signing tool (e.g., Sideloadly, ESign, Feather, or AltStore).

---

## License

This project is open source and available for personal and educational use.