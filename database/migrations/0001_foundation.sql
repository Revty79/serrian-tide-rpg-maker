-- Infrastructure only. No canonical rules, characters, worlds or campaigns yet.
CREATE TABLE foundation_metadata (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  application_id text NOT NULL CHECK (application_id = 'serrian-tide-rpg-maker'),
  foundation_version text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO foundation_metadata (singleton, application_id, foundation_version)
VALUES (true, 'serrian-tide-rpg-maker', '0.0.0');
