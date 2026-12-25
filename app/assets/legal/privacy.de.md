# Datenschutzerklärung – Haex Vault und haex.space

Stand: 25.12.2026

## 1. Verantwortliche Stelle

Martin Drechsel
Heinrich-Schütz-Straße 76
09130 Chemnitz
Deutschland
E-Mail: privacy@haex.space

## 2. Grundprinzip

Haex Vault speichert deine Daten auf deinen eigenen Geräten. Die App braucht kein
Konto bei uns, und es gibt keinen Sync-Server. Wir erhalten deine Vault-Inhalte
nicht. Es gibt keine Werbung und kein Tracking, und wir haben keinen eigenen
Analysedienst eingebaut. Auf Android sendet der Google-Baustein zum Scannen von
Codes Nutzungsdaten an Google (Abschnitt 6).

Verbindungen ins Internet baut die App trotzdem auf, einige davon ohne weiteres
Zutun, sobald du einen Vault öffnest. Welche das sind und wer dabei was erfährt,
steht in den Abschnitten 4 bis 6. Was beim Besuch der Website anfällt, steht in
Abschnitt 8, der Marketplace in Abschnitt 9.

Die Abschnitte 3 bis 7 gelten für Haex Vault ab Version 3.

## 3. Daten auf deinem Gerät

- **Vault:** Passwörter, Kontakte, Chats, Einstellungen, Daten von Erweiterungen und
  die Schlüssel deines Geräts liegen in einer mit AES-256 verschlüsselten
  Datenbank (SQLCipher). Entsperrt wird sie mit deinem Passwort.
- **Chat-Dateien:** gesendete und empfangene Dateien liegen verschlüsselt neben der
  Datenbank.
- **Diagnoseprotokoll:** Meldungen und Fehler der App stehen in einer
  unverschlüsselten Datei auf deinem Gerät. Die App verschickt sie nicht von
  selbst. Meldest du einen Fehler über die App, bereitet sie einen Text für GitHub
  vor und ersetzt darin Benutzername, Gerätename sowie Netzwerk- und
  E-Mail-Adressen. Abgeschickt wird er erst, wenn du es auf GitHub tust; dort ist
  er öffentlich.

Auch andere Dateien können unverschlüsselt sein, etwa heruntergeladene KI-Modelle
oder Dateien, die du selbst in normalen Ordnern ablegst.

**Android:** Je nach Einstellung deines Geräts kann Android App-Daten in dein
Google-Konto sichern. Das steuerst du in den Android-Einstellungen unter „Sicherung“.

## 4. Verbindung zwischen deinen Geräten

Verknüpfte Geräte gleichen sich direkt und verschlüsselt miteinander ab. Damit sie
sich finden und erreichen, nutzt die App Server Dritter, sogenannte Relays. **Mit
ihnen verbindet sie sich, sobald du einen Vault öffnest, auch wenn du nur ein Gerät
verwendest.**

**Nostr-Relays** (voreingestellt `relay.damus.io`, `nos.lol` und
`relay.primal.net`) übermitteln kurze, verschlüsselte Nachrichten, mit denen sich
deine Geräte finden. Sie sehen deine IP-Adresse und den Zeitpunkt. Außerdem
veröffentlicht jedes Gerät dort einen Schlüssel für den Chat (Abschnitt 5).

**iroh-Relays** (voreingestellt vier Server unter `relay.n0.iroh.link`, betrieben von
n0, in den USA, Europa und der Region Asien-Pazifik) vermitteln die Verbindung und
leiten sie weiter, wenn kein direkter Weg möglich ist. Sie sehen deine IP-Adresse,
die Kennungen der verbundenen Geräte, Zeitpunkt und Datenmenge, aber nicht den
Inhalt.

Bei einer direkten Verbindung sehen beide Geräte die IP-Adresse des anderen.

Unter Einstellungen › Föderation kannst du die voreingestellten Relays abschalten und
eigene eintragen. Ganz ohne Nostr-Relay finden sich deine Geräte nicht mehr.

Die Relays betreiben wir nicht und erhalten von ihnen keine Daten. Sie können
außerhalb der EU stehen; dort gilt möglicherweise ein geringeres Datenschutzniveau.
Soweit wir für die Voreinstellung verantwortlich sind, stützt sie sich auf Art. 6
Abs. 1 lit. f DSGVO (berechtigtes Interesse daran, dass Geräte ohne eigenen Server
zueinanderfinden).

## 5. Chat, Kontakte und Teilen

**Chat:** Nachrichten an Kontakte sind Ende-zu-Ende verschlüsselt und laufen über
Nostr-Relays, eigene wie die des Kontakts. Die Relays speichern sie, damit sie auch
ankommen, wenn der Empfänger gerade nicht erreichbar ist. Jede Nachricht trägt ein
Ablaufdatum von 30 Tagen; ob ein Relay sie dann löscht, liegt bei seinem Betreiber.
Ein Relay sieht deine IP-Adresse, die Schlüssel der empfangenden Geräte, die Größe
und den Zeitpunkt, aber weder Text noch Namen.

**Dateien im Chat** werden auf deinem Gerät verschlüsselt und auf einen
Blossom-Server geladen (voreingestellt `nostr.download`). Er sieht deine IP-Adresse,
die Größe und den Zeitpunkt, aber nicht den Inhalt. Die App lässt die Datei löschen,
sobald alle Geräte der Empfänger sie geladen haben, spätestens nach 30 Tagen. Auch
der Empfänger verbindet sich mit diesem Server. Unter Einstellungen kannst du einen
anderen oder gar keinen Server wählen.

**Freigegebene Dateien und Verbindungen zwischen Erweiterungen** laufen direkt oder
über ein iroh-Relay von Gerät zu Gerät (Abschnitt 4).

**Vault-Adresse:** Teilst du deine Vault-Adresse, erhält der Empfänger die von dir
ausgewählten Angaben sowie Kennungen und Relays deiner Geräte.

Was du geteilt hast, liegt danach bei den Empfängern. Wir können es nicht löschen.

## 6. Dienste, die du einrichtest oder startest

Diese Verbindungen entstehen erst, wenn du die Funktion nutzt. Jeder Dienst sieht
dabei deine IP-Adresse, und es gelten die Bestimmungen seines Betreibers.

- **KI-Anbieter:** Richtest du einen Anbieter ein (z. B. Anthropic, OpenRouter
  oder Abacus.AI), erhält er deine Eingaben, den Gesprächsverlauf und alles, was der
  Assistent dafür liest, etwa Dateien oder Webseiten. Mit lokalen Modellen bleiben
  Eingaben auf deinem Gerät. Programme der Anbieter lädst du auf Wunsch von deren
  Servern oder von GitHub.
- **Hugging Face:** Von `huggingface.co` lädt die App KI-, Sprach- und
  Stimmmodelle. Schaltest du den Sprachassistenten ein, sucht sie dort auch nach
  einer neuen Fassung der Aktivierungswort-Erkennung.
- **Spracheingabe:** Sprache wird auf deinem Gerät in Text umgewandelt. Den Text
  erhält ein KI-Anbieter nur, wenn du einen verwendest.
- **Browser des KI-Agenten:** Er ruft die Webseiten auf, die der Agent oder du
  öffnest. Voreingestellt sind DuckDuckGo für die Suche und Quad9 für
  Namensabfragen; den Anbieter für Namensabfragen kannst du ändern. Filterlisten
  gegen Tracker lädt die App von ihren Herausgebern.
- **Codes scannen auf Android:** Die Erkennung nutzt Google ML Kit und läuft auf
  deinem Gerät. Die Kamerabilder gehen nicht an Google. Der Baustein sendet aber nach
  Angaben von Google Gerätemodell, Android-Version, App-Version, eine Kennung und
  Leistungsdaten zur Diagnose und Nutzungsanalyse an Google:
  https://developers.google.com/ml-kit/android-data-disclosure
- **Eigene Speicher:** Bindest du S3, WebDAV oder SFTP ein, überträgt die App
  Dateien an den von dir gewählten Anbieter. Verschlüsselt sind sie dort nur, wenn
  du einen verschlüsselten Ordner verwendest.
- **Marketplace:** Öffnest du den Katalog, fragt die App `marketplace.haex.space` ab
  (Abschnitt 9), dazu weitere Marketplaces, die du selbst eingetragen hast.
- **Erweiterungen:** Sie stammen auch von anderen Entwicklern. Mit deiner
  Erlaubnis können sie auf Daten zugreifen und Verbindungen ins Internet aufbauen.
  Dafür sind ihre Entwickler verantwortlich.

## 7. Berechtigungen

- **Internet und Netzwerkstatus:** für die Verbindungen aus den Abschnitten 4 bis 6
- **Lokales Netzwerk:** um deine Geräte und eigene Speicher im selben Netz zu
  erreichen
- **Kamera (optional):** zum Scannen von Codes. Die Bilder werden dafür nicht
  gespeichert.
- **Mikrofon (optional):** für Spracheingabe, Sprachassistent und das Aufnehmen einer
  eigenen Stimme
- **Kontakte (optional, Android):** nur wenn du den Abgleich mit dem
  Telefon-Adressbuch einschaltest. Kontakte des Telefons kommen dann in den Vault
  und damit auch auf deine anderen Geräte; Änderungen gehen in beide Richtungen.
- **Zugriff auf alle Dateien (optional, Android):** für den Dateibrowser und den
  Dateiabgleich. Deine anderen verknüpften Geräte können dann ebenfalls auf diese
  Dateien zugreifen, solange du das auf dem Gerät nicht abschaltest.
- **Benachrichtigungen (optional):** etwa für neue Nachrichten. Die App erzeugt sie
  selbst, ohne Push-Dienst.

## 8. Website haex.space

Die Website, der Marketplace und unsere Linux-Paketquellen (`apt.haex.space`,
`rpm.haex.space` und `arch.haex.space`) laufen auf einem Server der netcup GmbH,
Karlsruhe, unserem Hosting-Anbieter. Hast du eine Paketquelle eingerichtet, ruft sie
auch dein System ab, wenn es nach Updates sucht.

**Zugriffsprotokoll:** Bei jedem Aufruf speichert der Server IP-Adresse,
Zeitpunkt, aufgerufene Adresse, Statuscode und Datenmenge sowie, falls dein
Browser sie sendet, die zuvor besuchte Seite und die Browserkennung. Wir
brauchen das Protokoll, um Fehler zu finden und Angriffe abzuwehren
(Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse am sicheren Betrieb).
Nach 14 Tagen werden die Einträge gelöscht.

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
Erweiterung und Version, die Kennung des Programms, Betriebssystem und App-Version
sowie dein Konto, falls du angemeldet bist, aber keine IP-Adresse. Damit zählen wir
Downloads (Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse an der Nutzungszählung).
Gelöscht werden die Einträge, wenn die Erweiterung aus dem Marketplace entfernt wird.

**Konto:** Ein Konto brauchst du, um Erweiterungen zu veröffentlichen oder zu
bewerten. Wir speichern:

- E-Mail-Adresse und Passwort (nur als Hash)
- Zeitpunkte von Registrierung, Bestätigung und letzter Anmeldung
- je Anmeldung IP-Adresse und Browserkennung
- ein Protokoll der Kontovorgänge, etwa Registrierung und An- oder Abmeldung;
  die IP-Adresse protokollieren wir nur, wenn dabei ein Serverfehler auftritt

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

- Google: siehe Abschnitte 3 und 6. Es gelten die Datenschutzbestimmungen von
  Google: https://policies.google.com/privacy
- netcup, Cloudflare und GitHub: siehe Abschnitt 8.
- Relays, Blossom-Server, KI-Anbieter, Speicher und weitere Dienste der App: siehe
  Abschnitte 4 bis 6. Es gelten die Bestimmungen des jeweiligen Betreibers.

Wir selbst geben deine Daten nicht an Werbe- oder Analyse-Anbieter weiter.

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
