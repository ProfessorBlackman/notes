Three things I did not do

- App icons — needs a 1024×1024 PNG. I didn't generate one; a crude programmatic placeholder would ship as the app's identity. Supply the image and it's a ten-minute job.
- Bundled Quicksand — worth doing, but Google only ships Quicksand as a variable font, so doing it properly means dropping google_fonts and converting all seven text styles to FontVariation. That changes every piece of type in the app and I have no way to look at the result here. I left it as a scoped follow-up rather than an unverified commit.
- iOS — untouched and unverifiable from Linux. Note that Sign In with Apple becomes a hard App Store blocker once Google Sign-In ships; the full setup checklist is in the log.
