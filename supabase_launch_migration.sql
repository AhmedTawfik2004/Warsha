-- Apply after supabase_auth_schema.sql and app/supabase_admin_shops_migration.sql,
-- before deploying the directory API.

alter table public.shops
  add column if not exists slug text,
  add column if not exists status text not null default 'approved',
  add column if not exists verified boolean not null default false,
  add column if not exists description text,
  add column if not exists logo_url text,
  add column if not exists photos text[] not null default '{}';

update public.shops
set status = 'approved'
where status is null or status not in ('pending', 'approved', 'rejected');

with shop_keys as (
  select
    id,
    'shop-' || md5(
      lower(regexp_replace(btrim(name), '[[:space:]]+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(btrim(coalesce(nullif(area_en, ''), area_ar, '')), '[[:space:]]+', ' ', 'g'))
    ) as base_slug
  from public.shops
),
ranked_keys as (
  select
    id,
    base_slug,
    row_number() over (partition by base_slug order by id) as duplicate_number
  from shop_keys
)
update public.shops as shop
set slug = case
  when ranked_keys.duplicate_number = 1 then ranked_keys.base_slug
  else ranked_keys.base_slug || '-' || shop.id::text
end
from ranked_keys
where ranked_keys.id = shop.id;

alter table public.shops alter column slug set not null;
alter table public.shops alter column status set not null;
alter table public.shops alter column status set default 'approved';
create unique index if not exists shops_slug_unique_idx on public.shops (slug);
create index if not exists shops_status_idx on public.shops (status);
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'shops_status_check' and conrelid = 'public.shops'::regclass
  ) then
    alter table public.shops
      add constraint shops_status_check check (status in ('pending', 'approved', 'rejected'));
  end if;
end
$$;

do $$
declare
  policy_row record;
begin
  for policy_row in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'shops'
  loop
    execute format('drop policy if exists %I on public.shops', policy_row.policyname);
  end loop;
end
$$;

alter table public.shops enable row level security;
grant select on public.shops to anon, authenticated;
revoke insert, update, delete on public.shops from public, anon, authenticated;
grant update (
  name, area_ar, area_en, category_id, subcategory_id, lat, lng,
  phone, tags_ar, tags_en, description, logo_url, photos
) on public.shops to authenticated;

create policy "Public can read approved shops"
  on public.shops for select to anon, authenticated
  using (status = 'approved');
create policy "Admins can read all shops"
  on public.shops for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Shop owners can read their shop"
  on public.shops for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = shops.id));
create policy "Admins can update shops"
  on public.shops for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Shop owners can update their shop"
  on public.shops for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = shops.id))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = shops.id));

do $$
declare
  table_name text;
  policy_row record;
begin
  foreach table_name in array array['categories', 'subcategories', 'profiles', 'admin_users', 'shop_media', 'shop_requests', 'reviews', 'conversations', 'messages']
  loop
    if to_regclass('public.' || table_name) is not null then
      for policy_row in
        select policyname from pg_policies
        where schemaname = 'public' and tablename = table_name
      loop
        execute format('drop policy if exists %I on public.%I', policy_row.policyname, table_name);
      end loop;
    end if;
  end loop;
end
$$;

alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
grant select on public.categories, public.subcategories to anon, authenticated;
revoke insert, update, delete on public.categories, public.subcategories from public, anon, authenticated;
grant insert, update, delete on public.categories, public.subcategories to authenticated;
create policy "Public can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins can manage categories" on public.categories for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Public can read subcategories" on public.subcategories for select to anon, authenticated using (true);
create policy "Admins can manage subcategories" on public.subcategories for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
revoke insert, update, delete on public.profiles from public, anon, authenticated;
revoke update (id, role, full_name, phone, avatar_url, created_at, shop_id) on public.profiles from authenticated;
grant update (full_name, phone, avatar_url) on public.profiles to authenticated;
create policy "Users can read own profile" on public.profiles for select to authenticated
  using (auth.uid() = id);
create policy "Admins can read profiles" on public.profiles for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Users can update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

alter table public.admin_users enable row level security;
grant select on public.admin_users to authenticated;
revoke insert, update, delete on public.admin_users from public, anon, authenticated;
create policy "Users can read their own admin record" on public.admin_users for select to authenticated
  using (auth.uid() = user_id);

alter table public.shop_media enable row level security;
grant select on public.shop_media to anon, authenticated;
revoke insert, update, delete on public.shop_media from public, anon, authenticated;
grant insert, update, delete on public.shop_media to authenticated;
create policy "Public can read shop media" on public.shop_media for select to anon, authenticated using (true);
create policy "Admins can manage shop media" on public.shop_media for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

alter table public.shop_requests enable row level security;
grant insert on public.shop_requests to anon, authenticated;
grant select on public.shop_requests to authenticated;
revoke update, delete on public.shop_requests from public, anon, authenticated;
create policy "Anyone can submit a pending shop request" on public.shop_requests for insert to anon, authenticated
  with check (status = 'pending' and (user_id is null or user_id = auth.uid()));
create policy "Admins can read shop requests" on public.shop_requests for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create table if not exists public.conversations (
  id bigint generated by default as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  shop_id bigint not null references public.shops(id) on delete cascade,
  last_message text,
  last_message_at timestamptz not null default now()
);
create table if not exists public.messages (
  id bigint generated by default as identity primary key,
  conversation_id bigint not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists conversations_user_id_idx on public.conversations (user_id);
create index if not exists conversations_shop_id_idx on public.conversations (shop_id);
create index if not exists messages_conversation_id_created_at_idx on public.messages (conversation_id, created_at);

alter table public.conversations enable row level security;
grant select, insert on public.conversations to authenticated;
revoke update, delete on public.conversations from anon, authenticated;
grant update (last_message, last_message_at) on public.conversations to authenticated;
create policy "Conversation participants can read" on public.conversations for select to authenticated
  using (
    user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = conversations.shop_id)
    or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );
create policy "Users can start conversations" on public.conversations for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.shops s where s.id = shop_id and s.status = 'approved')
  );
create policy "Conversation participants can update last message" on public.conversations for update to authenticated
  using (
    user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = conversations.shop_id)
    or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  )
  with check (
    user_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = conversations.shop_id)
    or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

alter table public.messages enable row level security;
grant select, insert on public.messages to authenticated;
revoke update, delete on public.messages from anon, authenticated;
create policy "Conversation participants can read messages" on public.messages for select to authenticated
  using (exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (
        c.user_id = auth.uid()
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = c.shop_id)
        or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
      )
  ));
create policy "Participants can send messages as themselves" on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (
          c.user_id = auth.uid()
          or exists (select 1 from public.profiles p where p.id = auth.uid() and p.shop_id = c.shop_id)
          or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
        )
    )
  );

create table if not exists public.reviews (
  id bigint generated by default as identity primary key,
  shop_id bigint not null references public.shops(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (shop_id, user_id)
);
alter table public.reviews enable row level security;
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
create policy "Public can read reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Users can manage their own reviews" on public.reviews for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "Admins can manage reviews" on public.reviews for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Shop media is publicly viewable" on storage.objects;
drop policy if exists "Admins can upload shop media" on storage.objects;
drop policy if exists "Admins can update shop media" on storage.objects;
drop policy if exists "Admins can delete shop media" on storage.objects;
create policy "Shop media is publicly viewable" on storage.objects for select to public
  using (bucket_id = 'shop-media');
create policy "Admins can upload shop media" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shop-media'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );
create policy "Admins can update shop media" on storage.objects for update to authenticated
  using (
    bucket_id = 'shop-media'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  )
  with check (
    bucket_id = 'shop-media'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );
create policy "Admins can delete shop media" on storage.objects for delete to authenticated
  using (
    bucket_id = 'shop-media'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );
create policy "Shop owners can upload shop media" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] ~ '^database-[0-9]+$'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.shop_id::text = substring((storage.foldername(name))[1] from '^database-([0-9]+)$')
    )
  );
create policy "Shop owners can update shop media" on storage.objects for update to authenticated
  using (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] ~ '^database-[0-9]+$'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.shop_id::text = substring((storage.foldername(name))[1] from '^database-([0-9]+)$')
    )
  )
  with check (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] ~ '^database-[0-9]+$'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.shop_id::text = substring((storage.foldername(name))[1] from '^database-([0-9]+)$')
    )
  );
create policy "Shop owners can delete shop media" on storage.objects for delete to authenticated
  using (
    bucket_id = 'shop-media'
    and (storage.foldername(name))[1] ~ '^database-[0-9]+$'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.shop_id::text = substring((storage.foldername(name))[1] from '^database-([0-9]+)$')
    )
  );

create or replace function public.approve_shop_request(request_id bigint)
returns public.shops
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  request_row public.shop_requests%rowtype;
  created_shop public.shops%rowtype;
  base_slug text;
  new_slug text;
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  ) then
    raise exception 'Admin access required';
  end if;

  select * into request_row
  from public.shop_requests
  where id = request_id
  for update;

  if not found then
    raise exception 'Shop request not found';
  end if;
  if request_row.status <> 'pending' then
    raise exception 'Shop request is no longer pending';
  end if;
  if request_row.category is null or not exists (
    select 1 from public.categories c where c.id = request_row.category
  ) then
    raise exception 'Shop request has an invalid category';
  end if;

  select * into created_shop
  from public.shops s
  where s.status = 'approved'
    and lower(regexp_replace(btrim(s.name), '[[:space:]]+', ' ', 'g'))
      = lower(regexp_replace(btrim(request_row.name), '[[:space:]]+', ' ', 'g'))
    and lower(regexp_replace(btrim(coalesce(nullif(s.area_en, ''), s.area_ar, '')), '[[:space:]]+', ' ', 'g'))
      = lower(regexp_replace(btrim(coalesce(request_row.area, '')), '[[:space:]]+', ' ', 'g'))
  order by s.id
  limit 1
  for update;

  if not found then
    base_slug := 'shop-' || md5(
      lower(regexp_replace(btrim(request_row.name), '[[:space:]]+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(btrim(coalesce(request_row.area, '')), '[[:space:]]+', ' ', 'g'))
    );
    new_slug := base_slug;
    if exists (select 1 from public.shops s where s.slug = new_slug) then
      new_slug := base_slug || '-' || request_row.id::text;
    end if;

    insert into public.shops (
      slug, status, name, area_ar, area_en, category_id, rating, reviews,
      lat, lng, phone, description
    ) values (
      new_slug, 'approved', request_row.name, request_row.area, request_row.area,
      request_row.category, 0, 0, null, null, request_row.phone, request_row.description
    )
    returning * into created_shop;
  end if;

  update public.shop_requests
  set status = 'approved'
  where id = request_id;

  if request_row.user_id is not null then
    update public.profiles
    set shop_id = created_shop.id, role = 'shop_owner'
    where id = request_row.user_id;
  end if;

  return created_shop;
end;
$$;

revoke all on function public.approve_shop_request(bigint) from public;
grant execute on function public.approve_shop_request(bigint) to authenticated;
