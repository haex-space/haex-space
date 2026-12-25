# Datenschutzerklärung – Haex Vault und haex.space

Stand: 25.12.2026

## 1. Verantwortliche Stelle

Martin Drechsel
Heinrich-Schütz-Straße 76
09130 Chemnitz
Deutschland
E-Mail: privacy@haex.space

## 2. Grundprinzip

Haex Vault ist eine local-first Anwendung. Alle Nutzerdaten werden ausschließlich
lokal auf deinem Gerät in einer mit AES-256 verschlüsselten SQLite-Datenbank
(SQLCipher) gespeichert. Eine Übertragung an Server findet nur statt, wenn du
selbst Sync-Server konfigurierst, Inhalte mit anderen teilst oder den Marketplace
für Erweiterungen nutzt (Abschnitt 9). Es gibt keine Werbung, kein Tracking und
keine Analyse-SDKs. Was beim Besuch der Website anfällt, steht in Abschnitt 8.

## 3. Lokale Datenverarbeitung (kein Datentransfer)

Lokal auf dem Gerät werden verarbeitet:

- Vault-Inhalte (Passwörter, Notizen, Dateien, Kalender etc., je nach
  installierten Haextensions) – AES-256 verschlüsselt
- Geräte-Identität: ed25519-Schlüsselpaar (Decentralized Identifier, DID)
- Biometrie-Material: Auf Android im Android KeyStore (RSA-4096 + AES-256-GCM);
  verlässt das Gerät nie

## 4. Optionaler Sync mit Servern

Wenn du einen Sync-Server konfigurierst (z. B. den von uns betriebenen Server
`sync.haex.space` oder einen selbstgehosteten), werden zur Synchronisation
folgende Daten an den von dir gewählten Server übertragen:

- Verschlüsselte Inhalte (Ciphertext) – für uns als Server-Betreiber nicht
  lesbar
- Synchronisations-Metadaten: Vault-ID, Tabellennamen, Primärschlüssel,
  CRDT-Spalten (HLC-Zeitstempel), Geräte-DIDs

**Zusätzlich** erheben wir folgende Daten, wenn du auf unserem Server
`sync.haex.space` ein Sync-Konto erstellst:

- E-Mail-Adresse — dient als eindeutiger Kontoidentifikator und zur
  Kontaktaufnahme in dienstrelevanten Angelegenheiten (z. B. Bestätigung
  einer Löschanfrage, Rechnungsstellung sobald kostenpflichtige Tarife
  verfügbar sind)

Betreiber selbst gehosteter oder Drittanbieter-Sync-Server entscheiden
unabhängig, welche Daten sie für die Konto-Registrierung verlangen; deren
eigene Datenschutzerklärungen gelten, nicht diese.

Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung), sofern du
unseren Server nutzt; alternativ Art. 6 Abs. 1 lit. f DSGVO (berechtigtes
Interesse an Funktionsfähigkeit der Synchronisation).

Speicherdauer und Löschung sind separat unter
[Kontolöschung](https://haex.space/de/account-deletion) beschrieben.
Kurz: Free-Accounts (ohne Zahlungshistorie) können innerhalb von 30 Tagen
vollständig gelöscht werden; bei bezahlten Accounts werden rechnungsrelevante
Daten für die gesetzlich vorgeschriebene Frist aufbewahrt (bis zu 10 Jahre
nach § 147 AO), danach werden alle Daten dauerhaft gelöscht.

## 5. Optionales Teilen mit anderen Personen (MLS / RFC 9420)

Wenn du einen Space mit anderen teilst, werden Inhalte Ende-zu-Ende verschlüsselt
über das Messaging Layer Security Protocol (RFC 9420) ausgetauscht. Der
Sync-Server vermittelt die verschlüsselten Pakete, kann sie aber nicht lesen.

## 6. Peer-to-Peer-Sync im lokalen Netzwerk

Im lokalen Netzwerk findet eine direkte Geräte-zu-Geräte-Synchronisation per
QUIC nach mDNS-Discovery statt. Es werden keine Daten an Dritte übertragen.

## 7. Berechtigungen

- Internet: für optionalen Server-Sync und mDNS-Discovery
- Kamera (optional): für das Scannen von QR-Codes zur Geräte-Kopplung. Es werden
  keine Fotos gespeichert oder übertragen.
- Biometrie (optional): nur zum Entsperren des Vaults; das biometrische Merkmal
  verlässt das Gerät nicht.

## 8. Website haex.space

Die Website und der Marketplace laufen auf einem Server der netcup GmbH,
Karlsruhe, unserem Hosting-Anbieter.

**Zugriffsprotokoll:** Bei jedem Aufruf speichert der Server IP-Adresse,
Zeitpunkt, aufgerufene Adresse, Statuscode und Datenmenge sowie, falls dein
Browser sie sendet, die zuvor besuchte Seite und die Browserkennung. Wir
brauchen das Protokoll, um Fehler zu finden und Angriffe abzuwehren
(Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse am sicheren Betrieb).
Eine feste Löschfrist gibt es derzeit nicht.

**Speicher im Browser:** Wir setzen kein Tracking ein. Gespeichert werden nur:

- Cookie `i18n_redirected`: deine Sprache, ein Jahr lang
- Local Storage `nuxt-color-mode`: helles oder dunkles Design
- Local Storage `marketplace-auth`: deine Anmeldung am Marketplace, nur wenn du
  dich anmeldest, bis du dich abmeldest

**Cloudflare Turnstile:** Anmeldung, Registrierung und das Zurücksetzen des
Passworts schützen wir mit Turnstile vor automatisierten Zugriffen. Schon beim
Öffnen dieser Seiten lädt dein Browser ein Skript von `challenges.cloudflare.com`.
Cloudflare, Inc. (USA) erhält dabei deine IP-Adresse sowie technische Daten zu
Browser und Gerät und prüft, ob ein Mensch die Seite bedient. Rechtsgrundlage ist
Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am Schutz der Konten vor
Missbrauch). Die Daten können in den USA verarbeitet werden. Mehr dazu:
https://www.cloudflare.com/turnstile-privacy-policy/

**unpkg:** Die Detailseiten der Erweiterungen und der Beschreibungseditor für
Entwickler laden Programmteile zur Textdarstellung vom öffentlichen Dienst
`unpkg.com`, den Cloudflare ausliefert. Dabei wird deine IP-Adresse dorthin
übertragen (Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse an der Darstellung
der Beschreibungen).

**Inhalte von Entwicklern:** Beschreibungen von Erweiterungen können Bilder von
fremden Servern enthalten. Öffnest du eine solche Seite, erfährt der fremde Server
deine IP-Adresse.

**GitHub:** Die Download-Links zu Haex Vault und Haex Pass führen zu GitHub. Mit
dem Klick gelten die Datenschutzbestimmungen von GitHub:
https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement

## 9. Marketplace für Erweiterungen

Den Marketplace nutzt du über die Website oder in Haex Vault. Stöbern und
Herunterladen gehen ohne Konto.

**Downloads:** Zu jedem Download einer Erweiterung speichern wir Zeitpunkt,
Erweiterung und Version, die IP-Adresse in umkodierter und gekürzter Form (sie
lässt sich meist wiederherstellen), die Kennung des Programms, Betriebssystem und
App-Version sowie dein Konto, falls du angemeldet bist. Damit zählen wir Downloads
und erkennen Missbrauch (Art. 6 Abs. 1 lit. f DSGVO). Eine feste Löschfrist gibt es
derzeit nicht.

**Konto:** Ein Konto brauchst du, um Erweiterungen zu veröffentlichen oder zu
bewerten. Wir speichern:

- E-Mail-Adresse und Passwort (nur als Hash)
- Zeitpunkte von Registrierung, Bestätigung und letzter Anmeldung
- je Anmeldung IP-Adresse und Browserkennung
- ein Protokoll der Kontovorgänge, etwa Registrierung und An- oder Abmeldung

E-Mails zur Bestätigung und zum Zurücksetzen des Passworts verschicken wir über
netcup.

**Profil für Entwickler:** Zum Veröffentlichen legst du ein Profil mit Anzeigename
und Kurzname an. Beschreibung, Website und Kontakt-E-Mail sind freiwillig. Alle
diese Angaben sind **öffentlich**, ebenso deine Erweiterungen samt Beschreibung,
Bildern und den Angaben im Manifest. Von API-Schlüsseln speichern wir Name, die
ersten Zeichen, einen Hash, das Ablaufdatum und die letzte Nutzung.

**Bewertungen:** Sterne, Titel, Text und Zeitpunkt sind öffentlich. Zusammen damit
ist die interne Kennung deines Kontos abrufbar, nicht aber deine E-Mail-Adresse.
Deine Bewertung kannst du jederzeit selbst löschen.

Rechtsgrundlage für Konto, Profil und Bewertungen ist Art. 6 Abs. 1 lit. b DSGVO
(Vertragserfüllung), für das Protokoll der Kontovorgänge Art. 6 Abs. 1 lit. f
DSGVO (berechtigtes Interesse an der Sicherheit der Konten).

**Speicherdauer und Löschung:** Wir speichern die Kontodaten, solange dein Konto
besteht. Zum Löschen genügt eine E-Mail von der Adresse deines Kontos an
privacy@haex.space. Mit dem Konto werden dein Profil, deine API-Schlüssel, deine
Erweiterungen und deine Bewertungen gelöscht; gespeicherte Downloads verlieren den
Bezug zu deinem Konto.

## 10. Dritte

- Google Play Store: stellt die App bereit. Es gelten die Datenschutzbestimmungen
  von Google: https://policies.google.com/privacy
- netcup, Cloudflare, unpkg und GitHub: siehe Abschnitt 8.
- Selbst gewählte Sync-Server / Cloud-Speicher: wenn du Drittanbieter (S3, R2,
  MinIO etc.) konfigurierst, gelten deren Datenschutzbestimmungen.

Es findet keine Weitergabe deiner Daten an Werbe- oder Analyse-Anbieter statt.

## 11. Deine Rechte (DSGVO)

Du hast das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung
(Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit
(Art. 20) und Widerspruch (Art. 21). Beschwerde kannst du bei einer
Datenschutz-Aufsichtsbehörde einlegen. Anfragen an: privacy@haex.space

## 12. Kontakt

Martin Drechsel
privacy@haex.space

## 13. Änderungen

Diese Erklärung kann angepasst werden, wenn sich Funktionen oder rechtliche
Anforderungen ändern. Die jeweils aktuelle Version findet sich unter
https://haex.space/de/privacy.
