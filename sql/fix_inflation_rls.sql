-- Allow authenticated users to insert/update economic data
-- This is necessary for the "Sync Inflation" feature to work

-- 1. Enable RLS (already enabled in schema, but good to be safe)
alter table public.economic_data enable row level security;

-- 2. Drop existing policies if they conflict (optional, but cleaner)
drop policy if exists "Economic data viewable by all" on economic_data;
drop policy if exists "Allow authenticated update economic_data" on economic_data;
drop policy if exists "Allow authenticated insert economic_data" on economic_data;

-- 3. Re-create View Policy
create policy "Economic data viewable by all" 
on economic_data for select 
using (true);

-- 4. Create Insert/Update Policies for authenticated users
create policy "Allow authenticated insert economic_data"
on economic_data for insert
with check (auth.role() = 'authenticated');

create policy "Allow authenticated update economic_data"
on economic_data for update
using (auth.role() = 'authenticated');
