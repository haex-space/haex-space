```
HLC format: <time>/<node>

"7688412039106381824/1100ffeeddccbbaa9f4d0a6bf7234e8a"
          │                          │
   decimal number              hex number
   (time + logical counter)    (the device that wrote the change)

// time: NTP-style 64-bit timestamp (uhlc crate): seconds since 1970 in the
//       upper 32 bits, a fraction of a second below, a small counter in the
//       lowest bits.
// node: the vault_device_uuid of the writing device, written in hex.
//
// Do not compare these strings as text. haex-crdt compares them as numbers,
// time first, then node. The clock state of a device is kept in the local
// table haex_crdt_configs_no_sync.
```
