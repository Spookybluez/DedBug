create table if not exists programs (
  id integer primary key,
  name text not null,
  platform text not null,
  program_url text not null,
  status text not null default 'active',
  disclosure_policy_summary text not null,
  reward_notes text not null,
  response_sla_notes text not null,
  deadline_at text not null default '',
  created_at text not null,
  updated_at text not null
);

create table if not exists scope_assets (
  id integer primary key,
  program_id integer not null references programs(id) on delete cascade,
  asset_type text not null,
  identifier text not null,
  notes text not null default '',
  active integer not null default 1
);

create table if not exists policy_rules (
  id integer primary key,
  program_id integer not null references programs(id) on delete cascade,
  rule_type text not null,
  title text not null,
  description text not null,
  severity text not null default 'info',
  source_reference text not null default ''
);
