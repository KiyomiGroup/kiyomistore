-- Run ONLY after the new site is uploaded and the new paystack-init is deployed.
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'orders'
  loop
    execute format('drop policy %I on public.orders', p.policyname);
  end loop;
end $$;

alter table public.orders enable row level security;
