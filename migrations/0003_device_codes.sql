CREATE TABLE device_codes (
  uid TEXT PRIMARY KEY NOT NULL,
  digest TEXT NOT NULL UNIQUE,
  issued_at INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  used_at INTEGER
);
