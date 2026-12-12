CREATE TABLE IF NOT EXISTS ward_register_imports (
  version text PRIMARY KEY,
  source text NOT NULL,
  rights text NOT NULL,
  status text NOT NULL CHECK (status IN ('synthetic','imported','blocked')),
  row_count integer NOT NULL CHECK (row_count >= 0),
  imported_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE wards
  ADD COLUMN IF NOT EXISTS import_version text
  REFERENCES ward_register_imports(version);
