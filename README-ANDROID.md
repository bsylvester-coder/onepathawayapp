# One Path Away on Android

This branch (`claude/project-thread-6agkdk`) adds an Android version of the One Path Away app, next to the iPhone app.
It works the same way as the iPhone app: it opens the live site, https://dmaonepathaway.netlify.app, so every change that goes live on Netlify shows up the next time the app is opened. No new Android build is needed for website changes.

The live website is not touched. Netlify publishes from `main`, and this work lives on its own branch.

What the Android app adds to the website:

- **MIDI keyboards.** Android's browser view has no Web MIDI, so the app listens to USB and Bluetooth MIDI keyboards through Android's own MIDI service (`plugins/capacitor-midi/android`). Discovery Mode, Check my playing, Name the Key and every other keyboard feature work unchanged.
- **Microphone.** Check my playing, Sing and Play it back can listen through the microphone. Android asks the first time.

The subscription on the iPhone (Apple's In-App Purchase) is iPhone only. On Android the Subscribe button never shows, so the Android app is for Durham Music Academy students who sign in. Selling it on Google Play would need Google Play Billing, which is a separate piece of work.

## What you need

- A Mac (or a Windows PC).
- Android Studio, free from https://developer.android.com/studio. It's a big download, so start it first.
- Node.js version 24 or newer, free from https://nodejs.org (pick the LTS button). You already have it if you built the iPhone app.
- The upload key: two files, `one-path-away-upload.jks` and `keystore.properties`. They are in the Claude project files, in the folder `one-path-away/android-upload-key`. They are never put on GitHub.
- An Android phone or tablet is helpful for testing, but not required.

## First time setup

1. Install Android Studio. Open it once and click through the Setup Wizard with the Standard choices. It downloads the Android SDK, which takes a while.
2. In GitHub Desktop, click Fetch origin. Then click Current Branch and pick `claude/project-thread-6agkdk`.
3. Copy the two upload key files into the project's `android` folder (the folder that has `build.gradle` and `gradlew` in it). In GitHub Desktop, choose Repository, then Show in Finder, then open `android`, and drop both files in. GitHub Desktop will not list them as changes; that's on purpose.
4. Choose Repository, then Open in Terminal, and type these one at a time, pressing Return after each:

   ```
   npm install
   npm run sync:android
   npm run open:android
   ```

   `npm run sync:android` copies the One Path Away page into the app. `npm run open:android` opens the app in Android Studio.

5. The first time, Android Studio spends a few minutes on "Gradle sync" (the progress bar at the bottom). Wait until it finishes. If it offers to update the Android Gradle Plugin, choose Don't remind me for this project.

## Build the bundle for Google Play

1. In Android Studio, choose Build, then Generate App Bundles or APKs, then Generate Bundles.
2. When it finishes, click "locate" in the message at the bottom right, or open `android/app/build/outputs/bundle/release/`.
3. The file `app-release.aab` is what you upload to Google Play. It is already signed with the upload key.

If Android Studio says the bundle isn't signed, check that `keystore.properties` and `one-path-away-upload.jks` are both in the `android` folder (not in `android/app`).

Every new upload to Google Play needs a higher version code. Before the next upload, open `android/app/build.gradle` and raise `versionCode 1` to `versionCode 2` (and so on). `versionName` is the version people see, such as `1.0` or `1.1`.

## Try it on an Android phone

1. On the phone, open Settings, then About phone, and tap Build number seven times. That turns on Developer options.
2. In Settings, open Developer options (often under System) and turn on USB debugging.
3. Plug the phone into the Mac and tap Allow on the phone.
4. In Android Studio, pick the phone at the top, then press the green Play button.

The emulator in Android Studio also runs the app, but it has no MIDI keyboard or real microphone.

## Using a keyboard on Android

- **USB keyboard:** plug it in with a USB-C cable or an OTG adapter. Tap Connect keyboard.
- **Bluetooth keyboard:** turn the keyboard's Bluetooth on and tap Connect keyboard. On Android 12 and newer, Android first asks to allow Nearby devices; tap Allow. Android's own list of nearby Bluetooth MIDI keyboards opens. Tap your keyboard and then Pair or Allow. The app remembers it and reconnects it the next time it opens.

## The upload key

Google Play signs the app for phones with its own key (Play App Signing, which is on by default for new apps). The key in `one-path-away/android-upload-key` only proves to Google that an upload came from you.

- Keep a backup copy of both files somewhere safe, such as a password manager or a USB drive, not only on this computer.
- If the upload key is ever lost, the app is not lost. Google can reset the upload key from Play Console (Test and release, then App integrity), which takes a few days.
- The password is in `keystore.properties`. Don't email it or put it on GitHub.

## How it works (for whoever maintains this)

- `capacitor.config.json`: shared by iPhone and Android. App name One Path Away, id `com.durhammusicacademy.onepathaway` (the same on both), web files from `www/`, `server.url` set to the live Netlify site, `server.errorPath` shows the bundled copy when offline.
- `android/`: the Android Studio project made by `npx cap add android` (Capacitor 9.1, minimum Android 8.0, target SDK 37, Android Gradle Plugin 9.4).
  - `app/src/main/AndroidManifest.xml`: internet and microphone permissions.
  - `app/build.gradle`: version, and the release signing that reads `android/keystore.properties` when it exists.
  - `app/src/main/res/mipmap-*`: the Champagne dawn icon (adaptive icon: the art sits in the background layer at 86 of 108 dp, over a blurred copy, so launchers that crop to a circle or squircle still show the whole road).
  - `app/src/main/res/drawable*/splash.png`: cream splash with the icon, used before Android 12. Android 12+ shows the icon on `#FAEEDC`.
- `plugins/capacitor-midi/android/`: the Android half of the MIDI plugin. It has the same JavaScript name (`Midi`), methods (`listSources`, `connectAll`, `showBluetoothPicker`) and events (`midiMessage`, `sourcesChanged`) as the iPhone plugin, so `web-bridge/capacitor-midi-bridge.js` works unchanged on both.
  - USB and already-open devices come from `MidiManager`; every output port is a source with id `deviceId:port`.
  - Bluetooth uses Android's Companion Device chooser filtered to the Bluetooth LE MIDI service, then `MidiManager.openBluetoothDevice`. Picked keyboards are saved in SharedPreferences (`opa_midi`) and reopened when the app starts and on each Connect.
  - The byte parser handles running status and skips real-time bytes and system exclusive messages; only note on, note off and controllers are passed on, like on iPhone.
  - Its manifest adds `BLUETOOTH_CONNECT` (asked at run time on Android 12+) and marks MIDI, Bluetooth LE, USB host and companion setup as optional features, so phones without them can still install the app.
- `plugins/capacitor-store/` has no Android half, so `Capacitor.isPluginAvailable('Store')` is false on Android and the page hides Subscribe.
- `npm run sync` (iPhone) and `npm run sync:android` (Android) each copy the page into `www/` and update only their own platform.
