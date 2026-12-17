# Test build: preview 193 (sign-up and subscriptions)

This branch is only for testing. It opens preview 193 instead of the live site, and it has a StoreKit test file so both plans can be bought for free in Xcode, before anything is set up in App Store Connect. Don't upload it to Apple.

## Build it

1. In GitHub Desktop, Fetch, then pick the branch `claude/ios-test-193`.
2. In Terminal, in the project folder: `npm install`, then `npm run sync`, then `npm run open`.
3. In Xcode: File, then Add Files to "App". Pick `ios/App/OnePathAway.storekit`. Untick every target, then Add.
4. Product, then Scheme, then Edit Scheme. Click Run, then Options. Set StoreKit Configuration to `OnePathAway.storekit`. Close.
5. Delete One Path Away from the iPhone, then Product, Clean Build Folder, then Play.

## What to try

- Make a free account with an email that isn't on the student list. You should see Monthly (first month $27.99, then $47.99 a month) and Annual ($469.99 a year), Restore Purchases, Sign out and Delete my account.
- Buy either plan. Test purchases cost nothing and the app should open.
- Sign in with a student email. The app should open with no prices.
- In Xcode, Debug, then StoreKit, then Manage Transactions shows the test purchases. Delete them there to see the plans again.

## Go back to the normal app

In GitHub Desktop pick `claude/project-thread-l6ymne` again, then `npm run sync`, then in Edit Scheme set StoreKit Configuration back to None.
