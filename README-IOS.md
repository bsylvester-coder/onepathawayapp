# One Path Away on iPhone

This branch wraps the One Path Away page in a real iPhone app.
Inside the app, Discovery Mode can hear USB and Bluetooth MIDI keyboards, which Safari can't do.

The live website is not touched. Netlify publishes from `main`, and this work lives on its own branch.

## What you need

- A Mac.
- Xcode, free from the Mac App Store. It's a big download, so start it first.
- Node.js version 24 or newer, free from https://nodejs.org (pick the LTS button).
- Your Apple ID. A free Apple ID is enough to put the app on your own iPhone.
- A USB cable for your iPhone.

## First time setup

1. Install Xcode from the App Store. Open it once, agree to its terms, and let it finish installing its extra parts.
2. Install Node.js from https://nodejs.org. Use the LTS download and click through the installer.
3. Get the project onto your Mac. The easiest way is GitHub Desktop (free from https://desktop.github.com):
   - Sign in with your GitHub account.
   - Choose File, then Clone Repository, then pick `onepathawayapp`.
   - At the top, click Current Branch and pick `claude/project-thread-l6ymne`.
   - Choose Repository, then Open in Terminal.
4. In the Terminal window that opens, type these one at a time and press Return after each:

   ```
   npm install
   npm run sync
   npm run open
   ```

   `npm run sync` copies the One Path Away page into the app. `npm run open` opens the app in Xcode.

5. In Xcode, sign the app with your Apple ID:
   - In the left column, click the blue `App` icon at the top.
   - Click the `Signing & Capabilities` tab.
   - Next to Team, choose Add an Account and sign in with your Apple ID.
   - Pick your name (Personal Team) as the Team.
   - If Xcode says the bundle identifier is taken, change `com.durhammusicacademy.onepathaway` to something like `com.durhammusicacademy.onepathaway.bryant`.

6. Get your iPhone ready:
   - Plug it into the Mac and tap Trust on the phone.
   - On the iPhone, open Settings, then Privacy & Security, then turn on Developer Mode. The phone restarts.

7. At the top of Xcode, pick your iPhone from the device list, then press the Play button.

8. The first time, the iPhone may say the developer isn't trusted. Open Settings, then General, then VPN & Device Management, tap your Apple ID, and tap Trust. Then open One Path Away again.

## Using a keyboard

- **USB keyboard:** plug it in with a USB-C cable, or a Lightning to USB Camera Adapter on older iPhones. Open Discovery Mode and tap Connect MIDI keyboard.
- **Bluetooth keyboard:** turn the keyboard's Bluetooth on. Tap Connect MIDI keyboard. Apple's Bluetooth screen opens. Tap your keyboard's name until it says Connected, then tap Done.
- The sustain pedal light works the same as on the website.
- If you hear nothing when you press Play, check the silent switch on the side of the iPhone.

## When the website changes

Nothing to do. The app opens the live site, https://dmaonepathaway.netlify.app, so every change that goes live on Netlify shows up the next time you open the app. If the app was already open, swipe it away and open it again.

With no internet, the app shows the copy of the page it was built with, so it still works offline (it may be older than the live site).

You only need Xcode again when:

- the app itself changes (its name, icon, permissions or the MIDI plugin), or
- you use a free Apple ID and the 7 days run out (see below).

To refresh the offline copy at the same time, run:

```
npm run update-web
npm run sync
```

Then press Play in Xcode.

## Free Apple ID or paid Apple Developer account

- With a free Apple ID, the app works on your own iPhone for 7 days. After that, plug in and press Play in Xcode again.
- The Apple Developer Program costs $99 a year. It removes the 7-day limit and lets you share the app with families through TestFlight or publish it on the App Store.

## How it works (for whoever maintains this)

- `capacitor.config.json`: Capacitor settings. App name One Path Away, id `com.durhammusicacademy.onepathaway`, web files from `www/`. `server.url` makes the app load the live Netlify site; `server.errorPath` shows the bundled copy in `www/` when the site can't load (offline).
- `scripts/copy-web.js`: copies `index.html` into `www/` and adds one line, `<script src="capacitor-midi-bridge.js"></script>`, before `</head>`. The page on `main` never needs that line.
- `web-bridge/capacitor-midi-bridge.js` (also served from `main` as `capacitor-midi-bridge.js`, which the live page loads only inside the app): in the app only, it supplies `navigator.requestMIDIAccess()` backed by the native plugin. Discovery Mode's existing MIDI code (`access.inputs`, `input.onmidimessage`, `e.data`, `onstatechange`, note on and off, and CC64 for the pedal) runs unchanged. If no keyboard is connected, Connect opens Apple's Bluetooth MIDI picker. In a normal browser the file does nothing.
- `plugins/capacitor-midi/`: a small Swift plugin using CoreMIDI. It connects to every MIDI source (USB, Bluetooth and any network session that is on), shows `CABTMIDICentralViewController` for Bluetooth pairing, and sends `midiMessage` events (note on, note off, controllers) and `sourcesChanged` events to the page.
- `ios/`: the Xcode project made by `npx cap add ios` (Capacitor 9, Swift Package Manager, iOS 16 and up). `Info.plist` has the Bluetooth and microphone permission messages.
- Capacitor 9's command line tool needs Node 24 or newer.

## The subscription (version 1.1)

Durham Music Academy students sign in with their email code and never see a price.
Everyone else sees Subscribe and Restore Purchases on the sign-in screen. Payment goes through Apple.

- Monthly: `com.durhammusicacademy.onepathaway.monthly` ($47.99 a month; new subscribers pay $27.99 for their first month).
- Yearly: `com.durhammusicacademy.onepathaway.annual` ($469.99 a year).
- Both are in the subscription group "One Path Away App". Anyone can make a free account in the app; academy students on the member list never pay.
- The price and length come from App Store Connect, so changing them there needs no new build.
- Subscribers don't sign in. Their progress stays on their device.
- The payment code is the small plugin in `plugins/capacitor-store` (Apple's StoreKit 2, no outside service).

### Build it

1. In GitHub Desktop, Fetch, then Pull this branch.
2. In Terminal: `npm install`, then `npm run sync`, then `npm run open`.
3. In Xcode, click `App`, then `Signing & Capabilities`, then `+ Capability`, and add `In-App Purchase`.
4. In the scheme menu at the top, pick One Path Away. The version is already 1.1 (build 3). Product, then Archive, then Distribute App to upload it.

### Test a purchase before sending it to Apple

1. In App Store Connect, go to Users and Access, then Sandbox, and add a test account with an email you don't use for anything else.
2. Install the app on your iPhone from Xcode and tap Subscribe. Sign in with the test account when Apple asks. Test purchases cost nothing.
3. On a test account, a month renews every few minutes, so you can watch it renew and expire.
