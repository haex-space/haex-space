# Contract: translation keys and corrected sentences

All new keys sit under `docs.sync.sections.discovery.connect` in `i18n/locales/{en,de}/docs/architecture/sync.json`.
The check requires every key below, non-empty, in both locales. The English file also feeds the still pictures.

## New keys

| Key (below `connect.`) | English | German |
| --- | --- | --- |
| `title` | How two devices connect | Wie sich zwei Geräte verbinden |
| `aria` | Diagram: two devices find each other through a Nostr relay and then connect, directly or through an iroh relay. | Diagramm: Zwei Geräte finden sich über ein Nostr-Relay und verbinden sich dann direkt oder über ein iroh-Relay. |
| `controls.previous` | Previous | Zurück |
| `controls.next` | Next | Weiter |
| `controls.play` | Play | Abspielen |
| `controls.pause` | Pause | Pause |
| `position` | Step {n} of {total} | Schritt {n} von {total} |
| `flows.same` | Same network | Gleiches Netz |
| `flows.networks` | Different networks | Verschiedene Netze |
| `flows.blocked` | Direct path blocked | Direkter Weg blockiert |
| `parts.phone.title` | Phone | Handy |
| `parts.phone.sub` | full encrypted copy of the vault | komplette Vault-Kopie, verschlüsselt |
| `parts.desktop.title` | Desktop | Desktop |
| `parts.desktop.sub` | full encrypted copy of the vault | komplette Vault-Kopie, verschlüsselt |
| `parts.nostr.title` | Nostr relay | Nostr-Relay |
| `parts.nostr.sub` | announcements only, no vault data, no chat | nur Ankündigungen, keine Vault-Daten, kein Chat |
| `parts.iroh.title` | iroh relay | iroh-Relay |
| `parts.iroh.sub` | forwards encrypted traffic only | leitet nur verschlüsselten Verkehr weiter |
| `connections.announce` | announces its address | meldet seine Adresse |
| `connections.hear` | device hears it | Gerät hört es |
| `connections.direct` | direct path (QUIC) | direkter Weg (QUIC) |
| `connections.fromRelay` | via relay | über das Relay |
| `steps.announce` | The phone announces its direct addresses and its iroh relay in a short-lived, encrypted message. | Das Handy meldet seine direkten Adressen und sein iroh-Relay in einer kurzlebigen, verschlüsselten Nachricht. |
| `steps.hear` | The desktop hears it and recognizes the phone from the vault's device list. | Der Desktop hört sie und erkennt das Handy an der Geräteliste des Vaults. |
| `steps.connectDirect` | The desktop tries the direct addresses and the relay at once. A direct address answers, so the connection is direct. | Der Desktop probiert die direkten Adressen und das Relay gleichzeitig. Eine direkte Adresse antwortet, die Verbindung ist also direkt. |
| `steps.connectRelay` | No direct address answers yet, so the connection starts through the iroh relay named in that message. | Noch antwortet keine direkte Adresse, deshalb beginnt die Verbindung über das iroh-Relay aus dieser Nachricht. |
| `steps.moveDirect` | The devices open a direct path and move onto it. The relay is no longer involved. | Die Geräte öffnen einen direkten Weg und wechseln darauf. Das Relay ist nicht mehr beteiligt. |
| `steps.blockedDirect` | The devices cannot open a direct path. | Die Geräte können keinen direkten Weg öffnen. |
| `steps.proveDirect` | Both prove they hold a key from the signed device list. Only then do vault changes flow. | Beide beweisen, dass sie einen Schlüssel der signierten Geräteliste besitzen. Erst danach fließen Änderungen des Vaults. |
| `steps.stayRelay` | The connection stays on the relay. Both prove their keys, then vault changes flow, still encrypted. | Die Verbindung bleibt auf dem Relay. Beide beweisen ihre Schlüssel, danach fließen die Änderungen des Vaults, weiterhin verschlüsselt. |

The wording of every step is checked against its source in [research.md](../research.md) R8 before it is final.

## Sentences to correct (FR-016)

| Key | English, new | German, new |
| --- | --- | --- |
| `docs.sync.sections.discovery.intro` | Devices have to find each other before they can connect. For this they announce where they can be reached on Nostr relays, and then connect directly or, while no direct path is open, through an iroh relay. | Geräte müssen sich finden, bevor sie sich verbinden können. Dafür melden sie auf Nostr-Relays, wo sie erreichbar sind, und verbinden sich danach direkt oder, solange kein direkter Weg offen ist, über ein iroh-Relay. |
| `docs.sync.sections.discovery.iroh.description` | A connection can start through an iroh relay when no direct address answers yet, and it moves to a direct path as soon as one opens. If none opens, the relay keeps forwarding the encrypted connection. This list can be changed in the settings as well. | Eine Verbindung kann über ein iroh-Relay beginnen, wenn noch keine direkte Adresse antwortet, und wechselt auf einen direkten Weg, sobald einer offen ist. Öffnet sich keiner, leitet das Relay die verschlüsselte Verbindung weiter. Auch diese Liste kannst du in den Einstellungen ändern. |
| `docs.architecture.sections.services.relays.description` | Nostr relays carry the short presence messages that devices use to find each other and, if you use the chat, messages to contacts. iroh relays carry the encrypted connection between devices that cannot reach each other directly yet, and keep carrying it when no direct path opens. Both lists can be edited in the settings. Chat attachments go to a Blossom server you choose. | Nostr-Relays transportieren die kurzen Präsenznachrichten, mit denen Geräte sich finden, und, falls du den Chat nutzt, Nachrichten an Kontakte. iroh-Relays tragen die verschlüsselte Verbindung zwischen Geräten, die sich noch nicht direkt erreichen können, und tragen sie weiter, wenn sich kein direkter Weg öffnet. Beide Listen kannst du in den Einstellungen ändern. Chat-Anhänge gehen an einen Blossom-Server deiner Wahl. |

`docs.sync.sections.discovery.nostr.description` keeps its text except one sentence. English: "A device that hears a message
from a device on the device list connects to it directly." becomes "A device that hears a message from a device on the
device list tries to connect to it, over the direct addresses in the message and through the iroh relay it names, at the
same time." German: "Ein Gerät, das die Nachricht eines Geräts auf der Geräteliste hört, verbindet sich direkt mit
ihm." becomes "Ein Gerät, das die Nachricht eines Geräts auf der Geräteliste hört, versucht sich mit ihm zu verbinden,
über die direkten Adressen in der Nachricht und über das darin genannte iroh-Relay, beides gleichzeitig."
