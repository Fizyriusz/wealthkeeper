
-- Allow authenticated users to insert new assets (Global Dictionary)
CREATE POLICY "Authenticated users can insert assets" ON public.assets FOR INSERT TO authenticated WITH CHECK (true);
