CREATE TABLE drivers (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 credential TEXT NOT NULL UNIQUE,
 team INTEGER NOT NULL,
 country TEXT NOT NULL,
 region TEXT NOT NULL,
 city TEXT NOT NULL,
 backup TEXT
);
CREATE TABLE scores (
 driver INTEGER NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
 level INTEGER NOT NULL, week INTEGER NOT NULL,
 stars INTEGER NOT NULL, steps INTEGER NOT NULL,
 PRIMARY KEY(driver,level,week)
);
CREATE INDEX weekly_scores ON scores(week,driver);
CREATE INDEX puzzle_best ON scores(week,level,steps);
