# Privacy Policy – Haex Vault and haex.space

Effective: 2026-12-25

## 1. Controller

Martin Drechsel
Heinrich-Schütz-Straße 76
09130 Chemnitz
Germany
Email: privacy@haex.space

## 2. Core principle

Haex Vault is a local-first application. All user data is stored exclusively on
your device in an AES-256 encrypted SQLite database (SQLCipher). Data is
transmitted to servers only if you configure sync servers yourself, share content
with others or use the extension marketplace (section 9). There are no ads, no
tracking, and no analytics SDKs. Section 8 describes what is processed when you
visit the website.

## 3. Local processing (no transfer)

Processed locally on your device:

- Vault contents (passwords, notes, files, calendar entries, etc., depending on
  installed Haextensions) – AES-256 encrypted
- Device identity: ed25519 key pair (Decentralized Identifier, DID)
- Biometric material: on Android, in the Android KeyStore (RSA-4096 +
  AES-256-GCM); never leaves the device

## 4. Optional server sync

If you configure a sync server (e.g. the server we operate at `sync.haex.space`
or a self-hosted one), the following data is transferred to that server for
synchronisation:

- Encrypted content (ciphertext) – not readable by us as server operator
- Sync metadata: vault ID, table names, primary keys, CRDT columns (HLC
  timestamps), device DIDs

**Additionally**, if you create a sync account on our server `sync.haex.space`,
we collect:

- Email address — used as your unique account identifier and to contact you
  about service-relevant matters (e.g. confirming a deletion request,
  invoicing once paid tiers are available)

Operators of self-hosted or third-party sync servers decide independently
which data they require for account registration; their own privacy policies
apply, not this one.

Legal basis (GDPR): Art. 6(1)(b) (contract performance) when using our server,
or Art. 6(1)(f) (legitimate interest in sync functionality).

Retention and deletion are described separately at
[Account Deletion](https://haex.space/account-deletion). In short: free
accounts (no payment history) can be fully deleted within 30 days; paid
accounts retain billing-relevant data for the legally required period
(up to 10 years per § 147 AO), after which everything is permanently deleted.

## 5. Optional sharing with others (MLS / RFC 9420)

When you share a space with others, content is end-to-end encrypted using the
Messaging Layer Security protocol (RFC 9420). The sync server relays encrypted
packets but cannot read them.

## 6. Peer-to-peer sync on local networks

On local networks, devices sync directly device-to-device over QUIC after mDNS
discovery. No data is transmitted to third parties.

## 7. Permissions

- Internet: for optional server sync and mDNS discovery
- Camera (optional): for scanning QR codes during device pairing. No photos are
  stored or transmitted.
- Biometrics (optional): only to unlock the vault; biometric features never
  leave the device.

## 8. The haex.space website

The website and the marketplace run on a server of netcup GmbH, Karlsruhe,
Germany, our hosting provider.

**Access log:** For every request the server stores the IP address, time,
requested address, status code and amount of data and, if your browser sends them,
the previously visited page and the browser identification. We need the log to find
errors and fend off attacks (Art. 6(1)(f) GDPR, legitimate interest in secure
operation). There is currently no fixed deletion period.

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

**unpkg:** The detail pages of extensions and the description editor for developers
load components for displaying text from the public service `unpkg.com`, which is
delivered by Cloudflare. Your IP address is transmitted to it (Art. 6(1)(f) GDPR,
legitimate interest in displaying the descriptions).

**Content from developers:** Descriptions of extensions can contain images from
other servers. If you open such a page, that server learns your IP address.

**GitHub:** The download links for Haex Vault and Haex Pass lead to GitHub. Once you
click them, GitHub's privacy statement applies:
https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement

## 9. Extension marketplace

You use the marketplace on the website or in Haex Vault. Browsing and downloading
work without an account.

**Downloads:** For every download of an extension we store the time, the extension
and its version, the IP address in a re-encoded and shortened form (it can usually
be recovered), the identification of the program, the operating system and app
version, and your account if you are signed in. We use this to count downloads and
detect abuse (Art. 6(1)(f) GDPR). There is currently no fixed deletion period.

**Account:** You need an account to publish or review extensions. We store:

- email address and password (only as a hash)
- the times of registration, confirmation and last sign-in
- the IP address and browser identification of each sign-in
- a log of account events, such as registration, sign-in and sign-out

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

- Google Play Store: distributes the app. Subject to Google's Privacy Policy:
  https://policies.google.com/privacy
- netcup, Cloudflare, unpkg and GitHub: see section 8.
- Sync servers / cloud storage you choose: if you configure third-party
  providers (S3, R2, MinIO etc.), their privacy policies apply.

We do not share your data with advertising or analytics providers.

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
