create table public.career_counselor_cache (
    cache_key text primary key,
    reply text not null
);

create table public.career_counselor_quota (
    usage_month date primary key,
    request_count integer not null
);

alter table public.career_counselor_cache enable row level security;
alter table public.career_counselor_quota enable row level security;
revoke all on public.career_counselor_cache, public.career_counselor_quota from anon, authenticated;
grant select, insert on public.career_counselor_cache to service_role;

create function public.reserve_career_counselor_request()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.career_counselor_quota as quota (usage_month, request_count)
    values (date_trunc('month', now() at time zone 'UTC')::date, 1)
    on conflict (usage_month) do update set request_count = quota.request_count + 1
    where quota.request_count < 500;
    return found;
end;
$$;

revoke all on function public.reserve_career_counselor_request() from public, anon, authenticated;
grant execute on function public.reserve_career_counselor_request() to service_role;
