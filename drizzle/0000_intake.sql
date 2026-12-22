CREATE TABLE intake_quota (
 bucket TEXT PRIMARY KEY,
 uses INTEGER NOT NULL CHECK(uses > 0),
 expires INTEGER NOT NULL
);
