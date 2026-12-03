-- CropWise schema. Create the database first:  CREATE DATABASE cropwise_db;
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS crop_prices (
  id          BIGSERIAL PRIMARY KEY,
  crop_name   TEXT        NOT NULL,
  variety     TEXT        NOT NULL DEFAULT '',
  grade       TEXT        NOT NULL DEFAULT '',
  market_name TEXT        NOT NULL,
  district    TEXT        NOT NULL DEFAULT '',
  state       TEXT        NOT NULL DEFAULT '',
  min_price   NUMERIC(12,2) CHECK (min_price IS NULL OR min_price > 0),
  max_price   NUMERIC(12,2) CHECK (max_price IS NULL OR max_price > 0),
  modal_price NUMERIC(12,2) NOT NULL CHECK (modal_price > 0),
  price_date  DATE        NOT NULL,
  source      TEXT        NOT NULL DEFAULT 'data.gov.in',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- prevents importing the same mandi record twice
  CONSTRAINT crop_prices_unique
    UNIQUE (state, district, market_name, crop_name, variety, grade, price_date)
);

CREATE INDEX IF NOT EXISTS idx_crop_prices_crop_date ON crop_prices (lower(crop_name), price_date DESC);
CREATE INDEX IF NOT EXISTS idx_crop_prices_state     ON crop_prices (state, district, market_name);
CREATE INDEX IF NOT EXISTS idx_crop_prices_date      ON crop_prices (price_date DESC);
