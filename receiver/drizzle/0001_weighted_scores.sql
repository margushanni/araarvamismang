CREATE TABLE scores_v2 (
  name_key TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_number INTEGER NOT NULL,
  wrong_guesses INTEGER NOT NULL
);
