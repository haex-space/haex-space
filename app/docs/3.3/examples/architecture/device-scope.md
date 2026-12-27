```sql
-- Data that belongs to one device but must stay safe when a vault file is
-- copied: vault_device_uuid is part of a unique index and references known_devices.
CREATE TABLE known_devices (
  installation_uuid  TEXT PRIMARY KEY NOT NULL,
  vault_device_uuid  TEXT NOT NULL,          -- the device ID used in HLCs
  alias              TEXT,
  first_seen         INTEGER NOT NULL
);
CREATE UNIQUE INDEX known_devices_merge ON known_devices (vault_device_uuid);

CREATE TABLE preferences (
  id                 TEXT PRIMARY KEY NOT NULL,
  vault_device_uuid  TEXT NOT NULL
                     REFERENCES known_devices(vault_device_uuid) ON DELETE CASCADE,
  key                TEXT NOT NULL,
  value              TEXT
);
-- "_merge" indexes: rows that collide on two devices are merged into one.
CREATE UNIQUE INDEX preferences_merge ON preferences (vault_device_uuid, key);

-- The nil UUID 00000000-0000-0000-0000-000000000000 is a reserved row in
-- known_devices that means "the whole vault". Any other value is one device.
```
