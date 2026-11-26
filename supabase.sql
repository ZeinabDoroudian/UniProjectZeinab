-- À coller dans Supabase : SQL Editor > New query > Run

create table public.placement_results (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  score int not null,
  level text not null,
  created_at timestamptz not null default now()
);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  email text not null,
  total int not null,
  receipt_path text not null,
  status text not null default 'pending' check (status in ('pending','paid','rejected')),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  course text not null check (course in ('deb1','deb2','int1','int2','av1','av2'))
);

alter table public.placement_results enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Chaque élève ne voit et n'ajoute que ses propres lignes.
-- Personne (sauf vous, dans le tableau de bord Supabase) ne peut changer le statut d'une commande.
create policy "own results read" on public.placement_results for select using (auth.uid() = user_id);
create policy "own results add"  on public.placement_results for insert with check (auth.uid() = user_id);
create policy "own orders read"  on public.orders for select using (auth.uid() = user_id);
create policy "own orders add"   on public.orders for insert with check (auth.uid() = user_id and status = 'pending');
create policy "own items read"   on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "own items add"    on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- Dossier privé pour les reçus (un sous-dossier par élève)
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "upload own receipt" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own receipt" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);

-- Pour valider un paiement : Table Editor > orders > passez status à 'paid'.
-- Les reçus sont dans Storage > receipts.
