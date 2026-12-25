# Privacy Policy – Haex Vault and haex.space

Effective: 2026-12-25

## 1. Controller

Martin Drechsel
Heinrich-Schütz-Straße 76
09130 Chemnitz
Germany
Email: privacy@haex.space

## 2. Core principle

Haex Vault stores your data on your own devices. The app needs no account with us,
and there is no sync server. We do not receive the contents of your vault. There are
no ads and no tracking, and we have built in no analytics service of our own. On
Android, the Google component that scans codes sends usage data to Google
(section 6).

The app still connects to the internet, in some cases without any action on your
part as soon as you open a vault. Sections 4 to 6 describe these connections and who
learns what. Section 8 describes what is processed when you visit the website,
section 9 covers the marketplace.

Sections 3 to 7 apply to Haex Vault version 3 and later.

## 3. Data on your device

- **Vault:** Passwords, contacts, chats, settings, data of extensions and the keys of
  your device are kept in an AES-256 encrypted database (SQLCipher). It is unlocked
  with your password.
- **Chat files:** Files you send and receive are stored encrypted next to the
  database.
- **Diagnostic log:** Messages and errors of the app are written to an unencrypted
  file on your device. The app never sends it on its own. If you report an error from
  the app, it prepares a text for GitHub and replaces your user name, device name,
  and network and email addresses in it. The text is only submitted when you do so on
  GitHub, where it is public.

Other files can be unencrypted too, such as downloaded AI models or files that you
put in ordinary folders yourself.

**Android:** Depending on the settings of your device, Android can back up app data to
your Google account. You control this in the Android settings under "Backup".

## 4. Connections between your devices

Linked devices sync with each other directly and encrypted. To find and reach each
other they use servers of third parties, called relays. **The app connects to them as
soon as you open a vault, even if you use only one device.**

**Nostr relays** (by default `relay.damus.io`, `nos.lol` and `relay.primal.net`) carry
short, encrypted messages that let your devices find each other. They see your IP
address and the time. Each device also publishes a key for the chat there
(section 5).

**iroh relays** (by default four servers under `relay.n0.iroh.link`, operated by n0, in
the USA, Europe and the Asia-Pacific region) help set up the connection and forward it
if no direct path is possible. They see your IP address, the identifiers of the
connected devices, the time and the amount of data, but not the content.

With a direct connection, both devices see each other's IP address.

Under Settings › Federation you can switch off the default relays and add your own.
Without any Nostr relay your devices can no longer find each other.

We do not operate these relays and receive no data from them. They can be located
outside the EU, where the level of data protection may be lower. To the extent that we
are responsible for the default setting, it is based on Art. 6(1)(f) GDPR (legitimate
interest in letting devices find each other without a server of their own).

## 5. Chat, contacts and sharing

**Chat:** Messages to contacts are end-to-end encrypted and travel over Nostr relays,
both yours and those of the contact. The relays store them so that they arrive even
if the recipient cannot be reached at the moment. Every message carries an expiry date
of 30 days; whether a relay then deletes it is up to its operator. A relay sees your
IP address, the keys of the receiving devices, the size and the time, but neither text
nor names.

**Files in the chat** are encrypted on your device and uploaded to a Blossom server (by
default `nostr.download`). It sees your IP address, the size and the time, but not the
content. The app asks the server to delete the file once all devices of the recipients
have downloaded it, or after 30 days at the latest. The recipient connects to this
server as well. In the settings you can choose another server or none.

**Shared files and connections between extensions** run from device to device, directly
or over an iroh relay (section 4).

**Vault address:** If you share your vault address, the recipient receives the details
you selected as well as identifiers and relays of your devices.

What you have shared is then in the hands of the recipients. We cannot delete it.

## 6. Services you set up or start

These connections are only made when you use the feature. Each service sees your IP
address, and the terms of its operator apply.

- **AI providers:** If you set up a provider (e.g. Anthropic, OpenRouter or Abacus.AI),
  it receives your input, the conversation so far and everything the assistant reads
  for it, such as files or web pages. With local models, your input stays on your
  device. If you ask for it, the app downloads the providers' programs from their
  servers or from GitHub.
- **Hugging Face:** The app downloads AI, speech and voice models from
  `huggingface.co`. When you switch on the voice assistant, it also looks there for a
  newer version of the wake word detection.
- **Voice input:** Speech is converted to text on your device. An AI provider only
  receives the text if you use one.
- **Browser of the AI agent:** It opens the web pages that you or the agent visit. By
  default it uses DuckDuckGo for searches and Quad9 to look up website names; you can
  change the provider for name lookups. The app downloads filter lists against
  trackers from their publishers.
- **Scanning codes on Android:** Recognition uses Google ML Kit and runs on your device.
  The camera images are not sent to Google. According to Google, the component does
  send device model, Android version, app version, an identifier and performance data
  to Google for diagnostics and usage analytics:
  https://developers.google.com/ml-kit/android-data-disclosure
- **Your own storage:** If you connect S3, WebDAV or SFTP, the app transfers files to
  the provider you chose. They are only encrypted there if you use an encrypted
  folder.
- **Marketplace:** When you open the catalog, the app queries `marketplace.haex.space`
  (section 9) and any other marketplaces you added.
- **Extensions:** These also come from other developers. With your permission they can
  access data and connect to the internet. Their developers are responsible for this.

## 7. Permissions

- **Internet and network state:** for the connections in sections 4 to 6
- **Local network:** to reach your devices and your own storage on the same network
- **Camera (optional):** for scanning codes. The images are not stored for this.
- **Microphone (optional):** for voice input, the voice assistant and recording a voice
  of your own
- **Contacts (optional, Android):** only if you switch on syncing with the phone's
  address book. The phone's contacts then enter the vault and so reach your other
  devices as well; changes go both ways.
- **Access to all files (optional, Android):** for the file browser and file sync. Your
  other linked devices can then access these files too, unless you switch this off on
  the device.
- **Notifications (optional):** for new messages, for example. The app creates them
  itself, without a push service.

## 8. The haex.space website

The website, the marketplace and our Linux package repositories (`apt.haex.space`,
`rpm.haex.space` and `arch.haex.space`) run on a server of netcup GmbH, Karlsruhe,
Germany, our hosting provider. If you have set up a package repository, your system
also contacts it when it looks for updates.

**Access log:** For every request the server stores the IP address, time,
requested address, status code and amount of data and, if your browser sends them,
the previously visited page and the browser identification. We need the log to find
errors and fend off attacks (Art. 6(1)(f) GDPR, legitimate interest in secure
operation). Entries are deleted after 14 days.

**Storage in your browser:** We do not use tracking. Only the following is stored:

- Cookie `i18n_redirected`: your language, for one year
- Local storage `nuxt-color-mode`: light or dark theme
- Local storage `marketplace-auth`: your marketplace login, only if you sign in,
  until you sign out

**Cloudflare Turnstile:** We protect sign-in, registration and password reset
against automated access with Turnstile. As soon as you open one of these pages,
your browser loads a script from `challenges.cloudflare.com`. Cloudflare, Inc.
(USA) receives your IP address and technical data about your browser and device,
and checks whether a human is using the page. The legal basis is Art. 6(1)(f) GDPR
(legitimate interest in protecting accounts against abuse). The data may be
processed in the USA. More information:
https://www.cloudflare.com/turnstile-privacy-policy/

**Content from developers:** Descriptions of extensions can contain images from
other servers. If you open such a page, that server learns your IP address.

**GitHub:** The download links for Haex Vault and Haex Pass lead to GitHub. Once you
click them, GitHub's privacy statement applies:
https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement

## 9. Extension marketplace

You use the marketplace on the website or in Haex Vault. Browsing and downloading
work without an account.

**Downloads:** For every download of an extension we store the time, the extension
and its version, the identification of the program, the operating system and app
version, and your account if you are signed in, but no IP address. We use this to
count downloads (Art. 6(1)(f) GDPR, legitimate interest in counting use). The
entries are deleted when the extension is removed from the marketplace.

**Account:** You need an account to publish or review extensions. We store:

- email address and password (only as a hash)
- the times of registration, confirmation and last sign-in
- the IP address and browser identification of each sign-in
- a log of account events, such as registration, sign-in and sign-out;
  we log the IP address only if a server error occurs in the process

We send emails for confirmation and password reset through netcup.

**Developer profile:** To publish, you create a profile with a display name and a
short name. Description, website and contact email are optional. All of these
details are **public**, as are your extensions with their description, images and
manifest data. For API keys we store the name, the first characters, a hash, the
expiry date and the last use.

**Reviews:** Stars, title, text and time are public. The internal identifier of your
account can be retrieved with them, but not your email address. You can delete your
review yourself at any time.

The legal basis for account, profile and reviews is Art. 6(1)(b) GDPR (contract
performance), and for the log of account events Art. 6(1)(f) GDPR (legitimate
interest in the security of accounts).

**Retention and deletion:** We store the account data for as long as your account
exists. To delete it, send an email from the address of your account to
privacy@haex.space. Your profile, API keys, extensions and reviews are deleted with
the account; stored downloads lose their link to your account.

## 10. Third parties

- Google: see sections 3 and 6. Google's Privacy Policy applies:
  https://policies.google.com/privacy
- netcup, Cloudflare and GitHub: see section 8.
- Relays, Blossom servers, AI providers, storage and other services of the app: see
  sections 4 to 6. The terms of the respective operator apply.

We ourselves do not share your data with advertising or analytics providers.

## 11. Your rights (GDPR)

You have the right to access (Art. 15), rectification (Art. 16), erasure
(Art. 17), restriction of processing (Art. 18), data portability (Art. 20), and
objection (Art. 21). You may lodge a complaint with a supervisory authority.
Requests to: privacy@haex.space

## 12. Contact

Martin Drechsel
privacy@haex.space

## 13. Changes

This policy may change as features or legal requirements evolve. The current
version is available at https://haex.space/privacy.
