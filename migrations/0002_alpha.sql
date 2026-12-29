CREATE TABLE invites (
  digest TEXT PRIMARY KEY NOT NULL,
  uid TEXT NOT NULL,
  used_at INTEGER
);
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY NOT NULL,
  uid TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX sessions_expiry ON sessions(expires);
CREATE INDEX sessions_uid ON sessions(uid);
