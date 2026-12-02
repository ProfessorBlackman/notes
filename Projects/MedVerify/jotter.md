Add NO_RESULT as the 5th tier for returning nothing

Q: When confidence is very low (say < 20), the engine should return nothing below a threshold, direct user to search manually

When a scan gives you a barcode AND a reg number (both present),  the strong evidence scoring should be: 
**Additive but capped at 50 for strong evidence.** Here's the reasoning: if both a barcode AND a reg number match, that's genuinely stronger signal than either alone, a counterfeit would have to copy both correctly. But letting them add to 90 from strong evidence alone means medium evidence (manufacturer, ingredients) becomes nearly irrelevant, which undermines the multi-signal philosophy. Capping at 50 means strong identifiers can get you to `PROBABLE_MATCH` territory on their own, but reaching `VERIFIED_MATCH` still requires corroborating medium evidence. That's the right behaviour.

So the weight structure becomes:

|Evidence|Individual Weight|Strong Evidence Pool (cap 50)|
|---|---|---|
|Registration Number|45|contributes up to 45|
|Barcode|45|contributes up to 45|
|_Both present_|—|capped at 50 total|
|Manufacturer|15|—|
|Active Ingredients|15|—|
|Generic Name|10|—|
|Product Name|8|—|
|Strength|5|—|
|Dosage Form|5|—|
|Category|2|—|

Max possible score: 50 (strong, capped) + 60 (all medium/supporting) = 110, normalized to 100.

And the unified tier system:

|Score|Tier|Returns to user|
|---|---|---|
|90–100|`VERIFIED_MATCH`|✅ Full result|
|70–89|`PROBABLE_MATCH`|⚠️ Full result with notes|
|40–69|`INSUFFICIENT_INFORMATION`|🔍 Partial result with warnings|
|20–39|`NO_RELIABLE_MATCH`|❓ Weak result, strong disclaimer|
|< 20|`NO_RESULT`|— Nothing returned, manual search prompt|

---
[2026-06-28 00:02:41,449: ERROR/MainProcess] Error scraping page: Message: tab crashed

  (Session info: chrome=149.0.7827.155)

Traceback (most recent call last):

  File "/app/scraper/browser.py", line 119, in scrape_page

    self.driver.get(self.BASE_URL)

  File "/usr/local/lib/python3.12/site-packages/selenium/webdriver/remote/webdriver.py", line 512, in get

    self.execute(Command.GET, {"url": url})

  File "/usr/local/lib/python3.12/site-packages/selenium/webdriver/remote/webdriver.py", line 492, in execute

    self.error_handler.check_response(response)

  File "/usr/local/lib/python3.12/site-packages/selenium/webdriver/remote/errorhandler.py", line 232, in check_response

    raise exception_class(message, screen, stacktrace)

selenium.common.exceptions.WebDriverException: Message: tab crashed

  (Session info: chrome=149.0.7827.155)

[2026-06-28 00:02:41,474: ERROR/MainProcess] Failed to fetch first page

[2026-06-28 00:02:41,744: INFO/MainProcess] WebDriver closed


---
```json
{
  "user_id": "3029e6c2-549f-407e-b6be-f74a00599424",
  "device_public_id": "527224c4-a7bd-4918-9d36-dfb6237145cb",
  "device_secret": "2daa73a45715e57a27bc76c7944d965b94b5caf9bfb9a2e546fa694468aba2fb",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMDI5ZTZjMi01NDlmLTQwN2UtYjZiZS1mNzRhMDA1OTk0MjQiLCJkZXZpY2UiOiI1MjcyMjRjNC1hN2JkLTQ5MTgtOWQzNi1kZmI2MjM3MTQ1Y2IiLCJleHAiOjE3ODI4NTkxMTgsImF1ZCI6Im1lZHZlcmlmeTpkZXZpY2UifQ._3FFEDrWck4OhaRB145HOSRI2R0kraix0OUpH25MCvA",
  "refresh_token": "d6378882edb948451d9671edf067d5737976f0a7fd147597596184a115c7249e",
  "token_type": "bearer",
  "expires_in": 1800
}
```


---

WARNING: Your Android app project: app located at: /home/amalitech-pc-10423/Desktop/medverify_mobile/android/app/build.gradle.kts
applies the Kotlin Gradle Plugin, which will cause build failures in future versions of Flutter. 
Please migrate your app to Built-in Kotlin using this guide: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers

WARNING: Your app uses the following plugins that apply Kotlin Gradle Plugin (KGP): camera_android_camerax, file_picker, firebase_analytics, image_picker_android, mobile_scanner, package_info_plus, sentry_flutter, share_plus, shared_preferences_android, url_launcher_android
Future versions of Flutter will fail to build if your app uses plugins that apply KGP.

Please check the changelogs of these plugins and upgrade to a version that supports Built-in Kotlin.
If no such version exists, report the issue to the plugin. If necessary, here is a guide on filing 
an issue against a plugin: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers#report-incompatible-kotlin-gradle-plugin-usage-to-plugin-authors

If you are a plugin author, please migrate your plugin to Built-in Kotlin using this guide: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-plugin-authors

---
---

# Things I'd improve

## 1. The biggest issue: This isn't really a Privacy Policy

A privacy policy legally needs to answer questions like:

- Who is collecting the data?
- Why?
- How long is it stored?
- Can users delete it?
- Who do you share it with?
- Where is it stored?
- What rights does the user have?

Right now it's closer to:

> "Here's some data we collect."

For beta?

Fine.

For production?

Not enough.

---

## 2. "We do not sell your personal information"

This sentence is good...

but incomplete.

I'd instead say something like:

> We do not sell your personal information. We only share information when necessary to provide the service, comply with legal obligations, protect users from fraud, or when required by law.

That covers much more.

---

## 3. Geolocation needs clarification

This line worries me slightly:

> Device geolocation to track potential areas of counterfeit distribution.

A user may read this as:

> "They're tracking me all the time."

I'd instead say

> Approximate location may be collected only when you perform a verification or voluntarily submit community data. This helps identify regional counterfeit activity and improve public health reporting.

That sounds much less invasive while still explaining why.

---

## 4. Device metadata

This is too vague.

Instead say things like

- app version
- operating system
- device model
- crash logs
- anonymous device identifier

People know what those are.

---

## 5. Accountability section

I actually like the idea...

but legally it doesn't belong under Terms.

It reads more like a community guideline.

I'd rename it:

> Community Reporting

or

> Reporting Suspicious Medicines

---

## 6. Last Updated

October 2023...

...when the app launches in 2026 😄

That needs updating.

---

# Missing sections

These are the ones I'd definitely add.

## Privacy Policy

I'd include:

- Information We Collect
- How We Use Information
- Legal Basis
- Information Sharing
- Data Security
- Data Retention
- Children's Privacy
- User Rights
- Contact Information
- Changes to this Policy

---

## Terms of Service

I'd include:

- Acceptance of Terms
- Eligibility
- Intended Use
- Accuracy Disclaimer
- Community Contributions
- Intellectual Property
- Limitation of Liability
- Suspension of Accounts
- Governing Law (Ghana)
- Contact

---

# One thing I'd be careful about

This sentence:

> assist the community in finding safe, affordable medicines.

I'd avoid saying

> safe medicines

because legally you're not certifying safety.

Maybe:

> assist users in verifying registered pharmaceutical products and identifying pricing information submitted by the community.

Much safer wording.

---

# FDA wording

You mention

> reporting to the FDA Ghana

I'd soften that.

Unless you've formally partnered with FDA, say

> information may be used to prepare reports that can be shared with relevant regulatory authorities.

or

> may be submitted to the appropriate regulatory authorities.

That avoids implying an official relationship.

---

# UI Suggestions

I have a few UI improvements as well.

### Add icons beside each section

Instead of long text blocks:

🛡 Data Security

📍 Location Data

📷 Community Images

📦 Verification Data

That breaks the page up nicely.

---

### Use collapsible sections

Instead of one long page:

```
▼ Information We Collect
▼ Why We Collect It
▼ Community Contributions
▼ Data Security
▼ Your Rights
▼ Contact Us
```

Much easier to scan.

---

### Add quick summary at the top

Something like:

> **Privacy at a Glance**
> 
> • We don't sell your data
> 
> • Community contributions are optional
> 
> • Location is used only to improve counterfeit detection
> 
> • You can contact us anytime

Most users will only read that summary.