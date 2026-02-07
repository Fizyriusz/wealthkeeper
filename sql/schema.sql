-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
  id uuid references auth.users not null primary key,
  updated_at timestamp with time zone,
  full_name text,
  currency text default 'PLN',
  constraint full_name_length check (char_length(full_name) >= 3)
);
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for select using ( true );
create policy "Users can insert their own profile." on profiles for insert with check ( auth.uid() = id );
create policy "Users can update own profile." on profiles for update using ( auth.uid() = id );

-- PORTFOLIOS
create table public.portfolios (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.portfolios enable row level security;
create policy "Users can view own portfolios" on portfolios for select using (auth.uid() = user_id);
create policy "Users can insert own portfolios" on portfolios for insert with check (auth.uid() = user_id);
create policy "Users can update own portfolios" on portfolios for update using (auth.uid() = user_id);
create policy "Users can delete own portfolios" on portfolios for delete using (auth.uid() = user_id);

-- ASSETS
create type asset_type as enum ('STOCK', 'CRYPTO', 'PHYSICAL', 'CASH');
create table public.assets (
  id uuid default uuid_generate_v4() primary key,
  ticker text not null,
  name text not null,
  type asset_type not null,
  currency text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.assets enable row level security;
create policy "Assets are viewable by everyone" on assets for select using (true);

-- TRANSACTIONS
create type transaction_type as enum ('BUY', 'SELL', 'DIVIDEND');
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  portfolio_id uuid references portfolios(id) not null,
  asset_id uuid references assets(id) not null,
  type transaction_type not null,
  quantity numeric not null,
  price_per_unit numeric not null, -- in asset currency
  currency text not null, -- asset currency usually
  exchange_rate numeric default 1.0, -- rate to base currency (PLN) at time of transaction
  fee numeric default 0,
  date timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.transactions enable row level security;
create policy "Users can view own transactions" on transactions for select using (auth.uid() = user_id);
create policy "Users can insert own transactions" on transactions for insert with check (auth.uid() = user_id);
create policy "Users can update own transactions" on transactions for update using (auth.uid() = user_id);
create policy "Users can delete own transactions" on transactions for delete using (auth.uid() = user_id);

-- MARKET PRICES (Cache)
create table public.market_prices (
  id uuid default uuid_generate_v4() primary key,
  asset_id uuid references assets(id) not null,
  price numeric not null,
  currency text not null,
  last_updated timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.market_prices enable row level security;
create policy "Market prices viewable by all" on market_prices for select using (true);

-- ECONOMIC DATA (Inflation)
create table public.economic_data (
  id uuid default uuid_generate_v4() primary key,
  indicator text not null, -- e.g., 'CPI'
  value numeric not null,
  date date not null, -- First day of the month usually
  country text default 'PL',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.economic_data enable row level security;
create policy "Economic data viewable by all" on economic_data for select using (true);
create policy "Allow authenticated insert economic_data" on economic_data for insert with check (auth.role() = 'authenticated');
create policy "Allow authenticated update economic_data" on economic_data for update using (auth.role() = 'authenticated');
