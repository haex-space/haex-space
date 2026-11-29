```sql
-- Data that belongs to one device but must stay safe when a vault file is
-- copied: a composite key with vault_device_uuid and a foreign key to known_devices.
CREATE TABLE known_devices (
  installation_uuid  TEXT PRIMARY KEY NOT NULL,
  vault_device_uuid  TEXT NOT NULL UNIQUE,   -- the device ID used in HLCs
  alias              TEXT,
  first_seen         INTEGER NOT NULL
);

CREATE TABLE preferences (
  vault_device_uuid  TEXT NOT NULL
                     REFERENCES known_devices(vault_device_uuid) ON DELETE CASCADE,
  key                TEXT NOT NULL,
  value              TEXT,
  PRIMARY KEY (vault_device_uuid, key)
);

-- The nil UUID 00000000-0000-0000-0000-000000000000 is a reserved row in
-- known_devices that means "the whole vault". Any other value is one device.
```
