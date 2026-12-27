-- Quayfall leaderboard. Paste all of this into the Supabase SQL editor and press Run. Safe to run again.
-- Players never touch the table: the public key can only call the three functions below.

create table if not exists public.scores (
  board  text        not null,                 -- 'quay', 'frost', or a daily run such as 'd2027-01-31'
  player uuid        not null,                 -- random id made on the phone; never sent back to anyone
  tag    integer     not null,                 -- callsign, as a number the game turns into words (so no free text)
  score  integer     not null,
  wave   smallint    not null,
  at     timestamptz not null default now(),
  tried  timestamptz not null default now(),
  primary key (board, player)
);
create index if not exists scores_rank on public.scores (board, score desc, at);
alter table public.scores enable row level security;             -- and no policies: nobody reads or writes directly
revoke all on public.scores from public, anon, authenticated;

create or replace function public.submit_score(p_id uuid, p_tag integer, p_board text, p_score integer, p_wave integer, p_secs integer)
returns json language plpgsql security definer set search_path = '' as $$
declare v_today date := (now() at time zone 'utc')::date; v_best integer; v_rank integer; v_total integer;
begin
  if p_id is null or p_tag is null or p_board is null or p_score is null or p_wave is null or p_secs is null
     or p_tag not between 0 and 409599 then raise exception 'bad request' using errcode = '22023'; end if;
  if p_board not in ('quay', 'frost') and p_board not in ('d' || v_today, 'd' || (v_today - 1)) then
    raise exception 'board closed' using errcode = '22023'; end if;
  -- What a run can reach at most, with plenty of room. This stops silly numbers, not a careful cheat.
  if p_wave not between 1 and 80 or p_score < 0 or p_secs < 5 * (p_wave - 1)
     or p_score > 20000 + 40000 * p_wave + 8000 * p_wave * p_wave then
    raise exception 'score not possible' using errcode = '22023'; end if;

  insert into public.scores as s (board, player, tag, score, wave) values (p_board, p_id, p_tag, p_score, p_wave)
  on conflict (board, player) do update set
    tag = excluded.tag, tried = now(),
    at    = case when excluded.score > s.score then now() else s.at end,
    wave  = case when excluded.score > s.score then excluded.wave else s.wave end,
    score = greatest(s.score, excluded.score)
    where s.tried < now() - interval '3 seconds';

  if random() < 0.01 then delete from public.scores where board like 'd%' and board < 'd' || (v_today - 30); end if;
  select score into v_best from public.scores where board = p_board and player = p_id;
  select count(*) filter (where score > v_best) + 1, count(*) into v_rank, v_total from public.scores where board = p_board;
  return json_build_object('rank', v_rank, 'total', v_total, 'best', v_best);
end $$;

create or replace function public.leaderboard(p_board text, p_id uuid default null)
returns json language sql stable security definer set search_path = '' as $$
  with r as (select rank() over (order by score desc) as r, tag as t, score as s, wave as w, at, coalesce(player = p_id, false) as me
             from public.scores where board = p_board),
       top as (select r, t, s, w, me from r order by s desc, at limit 50)
  select json_build_object('total', (select count(*) from r), 'top', coalesce((select json_agg(top) from top), '[]'::json),
                           'me', (select row_to_json(m) from (select r, t, s, w from r where me limit 1) m));
$$;

create or replace function public.forget_me(p_id uuid)
returns void language sql security definer set search_path = '' as $$ delete from public.scores where player = p_id; $$;

revoke execute on function public.submit_score(uuid, integer, text, integer, integer, integer), public.leaderboard(text, uuid), public.forget_me(uuid) from public;
grant  execute on function public.submit_score(uuid, integer, text, integer, integer, integer), public.leaderboard(text, uuid), public.forget_me(uuid) to anon, authenticated;
