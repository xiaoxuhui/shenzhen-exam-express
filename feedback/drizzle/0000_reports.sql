CREATE TABLE feedback (
 qid TEXT NOT NULL, variant INTEGER NOT NULL, release TEXT NOT NULL,
 kind TEXT NOT NULL, count INTEGER NOT NULL, updated_at INTEGER NOT NULL,
 PRIMARY KEY (qid, variant, release, kind)
);
--> statement-breakpoint
CREATE TABLE submissions (
 nonce TEXT PRIMARY KEY NOT NULL, submitted INTEGER NOT NULL,
 qid TEXT NOT NULL, variant INTEGER NOT NULL, release TEXT NOT NULL,
 kind TEXT NOT NULL, note TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX by_time ON submissions (submitted);
