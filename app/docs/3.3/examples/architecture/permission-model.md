```jsonc
// One remembered permission (a row of extension_permissions)
{
  "extension_id": "…",
  "kind": "database",          // what the permission is about
  "action": "readWrite",       // what the extension may do
  "target": "<table prefix, origin, program, …>",
  "status": "granted",         // "granted" | "denied" | "ask"
  "declared": true,            // came from the manifest and was confirmed at install
  "vault_device_uuid": "…"     // nil UUID = every device of the vault; set for shell and for
                               // web targets on this computer or in your own network
}

// Kinds and their actions
//   database          read | readWrite
//   filesystem        read | readWrite
//   web               GET | POST | PUT | … | *      (target: an origin)
//                     connect                        (WebSocket)
//   shell             execute                        (desktop only, per device)
//   passwords         read | readWrite
//   contacts          read
//   mail              fetch | send | poll
//   notifications     show
//   remoteStorage     read | readWrite | add
//   encryptedFolder   read | readWrite               (granted by you, never declared)
//   agentTool         read | change | destructive | *
//   model             an effort: none … max          (granted by you, never declared)
//   modelDestination  send                           (granted by you, never declared)
//   peers             connect
```
