-- Bảng xếp hạng GameCloud. Chạy lại nhiều lần không lỗi.
create table if not exists public.leaderboard (
  id bigint generated always as identity primary key
);
alter table public.leaderboard add column if not exists username text not null check (char_length(username) between 2 and 30);
alter table public.leaderboard add column if not exists score integer not null default 0 check (score >= 0);
alter table public.leaderboard add column if not exists created_at timestamptz not null default now();
create unique index if not exists leaderboard_username_key on public.leaderboard (username);
create index if not exists leaderboard_score_idx on public.leaderboard (score desc);

-- RLS: ai cũng xem được; chỉ service_role (Worker) được ghi
alter table public.leaderboard enable row level security;
drop policy if exists leaderboard_read on public.leaderboard;
create policy leaderboard_read on public.leaderboard for select to anon, authenticated using (true);
revoke all on public.leaderboard from anon, authenticated;
grant select on public.leaderboard to anon, authenticated;
grant all on public.leaderboard to service_role;

-- rank được tính khi đọc nên không bao giờ bị lệch
create or replace view public.leaderboard_ranked with (security_invoker = true) as
  select username, score, rank() over (order by score desc) as rank, created_at from public.leaderboard;
revoke all on public.leaderboard_ranked from anon, authenticated;
grant select on public.leaderboard_ranked to anon, authenticated, service_role;

-- Dữ liệu mẫu (tên giả, xóa trước khi dùng thật)
insert into public.leaderboard (username, score) values
  ('mau_nguoi_choi_1', 1500), ('mau_nguoi_choi_2', 1200), ('mau_nguoi_choi_3', 900)
on conflict do nothing;
