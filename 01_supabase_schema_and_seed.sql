-- Gokula Fresh Dairy: run this whole file once in Supabase > SQL Editor
create extension if not exists pgcrypto;

create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text default 'Vijayanagar',
  litres_per_day numeric(4,1) not null check (litres_per_day > 0),
  rate_per_litre numeric(6,2) not null default 56,
  created_at timestamptz default now()
);

create table pauses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  created_at timestamptz default now(),
  check (end_date >= start_date)
);

create table deliveries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  delivery_date date not null,
  litres numeric(4,1) not null,          -- snapshot, so old bills never change
  status text not null check (status in ('delivered','missed')),
  created_at timestamptz default now(),
  unique (household_id, delivery_date)
);

-- Block ticking a delivery on a paused day (the root cause of the 12 disputes)
create or replace function block_delivery_on_paused_day() returns trigger as $$
begin
  if new.status = 'delivered' and exists (
    select 1 from pauses p
    where p.household_id = new.household_id
      and new.delivery_date between p.start_date and p.end_date) then
    raise exception 'This household is paused on %', new.delivery_date;
  end if;
  return new;
end; $$ language plpgsql;

create trigger trg_block_paused before insert or update on deliveries
for each row execute function block_delivery_on_paused_day();

-- Sample households (from the brief)
insert into households (name, litres_per_day) values
 ('Sharma',1),('Rao',0.5),('Iyer',2),('Khan',1),
 ('Gowda',1.5),('Thomas',0.5),('Bhat',1),('Reddy',2);

insert into pauses (household_id, start_date, end_date)
select id, '2026-12-05', '2026-12-09' from households where name='Khan';
insert into pauses (household_id, start_date, end_date)
select id, '2026-12-20', '2026-12-22' from households where name='Reddy';

-- Delivered days 1-11 Dec (paused days skipped). 12 Dec is left for the live demo.
insert into deliveries (household_id, delivery_date, litres, status)
select h.id, d::date, h.litres_per_day, 'delivered'
from households h
cross join generate_series('2026-12-01'::date,'2026-12-11'::date,'1 day') d
where not exists (select 1 from pauses p where p.household_id=h.id
                  and d::date between p.start_date and p.end_date);

-- Views
create view paused_days_by_month as
select p.household_id, date_trunc('month', d)::date as month, count(*)::int as paused_days
from pauses p, generate_series(p.start_date, p.end_date, interval '1 day') d
group by 1,2;

create view monthly_bills as
with x as (
  select household_id, date_trunc('month', delivery_date)::date as month,
         count(*) filter (where status='delivered')::int as delivered_days,
         coalesce(sum(litres) filter (where status='delivered'),0) as litres
  from deliveries group by 1,2)
select h.id as household_id, h.name, h.litres_per_day, x.month, x.delivered_days, x.litres,
       x.litres * h.rate_per_litre as amount,
       coalesce(pd.paused_days,0) as paused_days
from households h
join x on x.household_id = h.id
left join paused_days_by_month pd on pd.household_id = h.id and pd.month = x.month;

-- Demo-only open access (no login in this prototype)
alter table households enable row level security;
alter table pauses enable row level security;
alter table deliveries enable row level security;
create policy demo_all on households for all using (true) with check (true);
create policy demo_all on pauses for all using (true) with check (true);
create policy demo_all on deliveries for all using (true) with check (true);
grant select on monthly_bills, paused_days_by_month to anon, authenticated;

-- CHECK: expected running bill to 11 Dec = Rs 5,572 total (Khan = Rs 336)
-- select name, amount from monthly_bills where month='2026-12-01' order by name;
