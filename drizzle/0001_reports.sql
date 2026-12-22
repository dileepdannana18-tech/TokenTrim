CREATE TABLE reports (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE leads (report_id TEXT PRIMARY KEY REFERENCES reports(id) ON DELETE CASCADE, email TEXT NOT NULL, company TEXT, role TEXT, spend TEXT, intent TEXT NOT NULL, created_at INTEGER NOT NULL);
