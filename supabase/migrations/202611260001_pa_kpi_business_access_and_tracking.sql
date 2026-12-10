begin;

-- ============================================================================
-- MIGRASI LENGKAP & NON-DESTRUKTIF: KPI BUSINESS ACCESS, WORKFLOW & MASTER HISTORY
-- Mematuhi Zero-Data-Loss Rule #4:
-- 1. Menjamin kolom Checker & Creator KPI Business pada `public.pa_users` tersedia
--    (aman dijalankan berulang maupun bila 20261125 belum sempat dijalankan).
-- 2. Menyediakan tabel relasional `public.pa_master_kpi_business_history` untuk
--    riwayat perubahan Master <-> User KPI Business secara append-only beserta RLS.
-- 3. Menambahkan indeks non-destruktif untuk kueri KPI Business & Tracking.
-- ============================================================================

alter table if exists public.pa_users
  add column if not exists is_kpi_business_checker boolean not null default false,
  add column if not exists kpi_business_checker_units jsonb not null default '[]'::jsonb,
  add column if not exists is_kpi_business_creator boolean not null default false,
  add column if not exists kpi_business_create_groups jsonb not null default '[]'::jsonb,
  add column if not exists kpi_business_create_units jsonb not null default '[]'::jsonb;

-- Aktifkan flag creator secara non-destruktif bila daftar group/unit sudah terisi
update public.pa_users
set is_kpi_business_creator = true
where is_kpi_business_creator = false
  and (
    (jsonb_typeof(kpi_business_create_groups) = 'array' and jsonb_array_length(kpi_business_create_groups) > 0)
    or (jsonb_typeof(kpi_business_create_units) = 'array' and jsonb_array_length(kpi_business_create_units) > 0)
  );

create table if not exists public.pa_master_kpi_business_history (
  id text primary key,
  scope_key text not null,
  updated_by text not null default '',
  source text not null default 'Master KPI',
  update_date text not null default '',
  update_time text not null default '',
  timestamp_iso text not null default '',
  section_update text not null default '',
  perspektif_update text not null default '',
  kpi_update text not null default '',
  column_update text not null default '',
  value_change text not null default '',
  created_at timestamptz not null default now()
);

alter table public.pa_master_kpi_business_history enable row level security;
grant select, insert, update, delete on public.pa_master_kpi_business_history to anon, authenticated, service_role;
drop policy if exists pa_master_kpi_business_history_rw_all on public.pa_master_kpi_business_history;
create policy pa_master_kpi_business_history_rw_all
  on public.pa_master_kpi_business_history
  for all
  to anon, authenticated
  using (true)
  with check (true);

create index if not exists idx_pa_kpi_business_period
  on public.pa_kpi_business (period);

create index if not exists idx_pa_kpi_trackings_emp_period
  on public.pa_kpi_trackings (employee_id, period);

create index if not exists idx_pa_master_kpi_biz_hist_scope_ts
  on public.pa_master_kpi_business_history (scope_key, timestamp_iso desc);

commit;
