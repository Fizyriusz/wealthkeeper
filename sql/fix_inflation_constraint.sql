
-- Add unique constraint to economic_data to support upsert
ALTER TABLE public.economic_data
ADD CONSTRAINT economic_data_unique_date_indicator_country UNIQUE (date, indicator, country);
