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

create table if not exists findings (
  id integer primary key,
  program_id integer not null references programs(id) on delete cascade,
  title text not null,
  summary text not null default '',
  severity text not null default 'medium',
  confidence text not null default 'medium',
  status text not null default 'draft',
  reproduction_steps text not null default '',
  impact_statement text not null default '',
  affected_asset_summary text not null default '',
  created_at text not null,
  updated_at text not null
);

create table if not exists finding_scope_assets (
  finding_id integer not null references findings(id) on delete cascade,
  scope_asset_id integer not null references scope_assets(id) on delete cascade,
  primary key (finding_id, scope_asset_id)
);

create table if not exists evidence_items (
  id integer primary key,
  finding_id integer not null references findings(id) on delete cascade,
  kind text not null,
  title text not null,
  description text not null default '',
  file_path text not null,
  content_hash text not null,
  captured_at text not null,
  created_at text not null
);

create table if not exists report_drafts (
  id integer primary key,
  finding_id integer not null references findings(id) on delete cascade,
  template_name text not null,
  title text not null,
  body_markdown text not null,
  version integer not null default 1,
  last_generated_at text not null,
  last_edited_at text not null
);

create table if not exists report_exports (
  id integer primary key,
  finding_id integer not null references findings(id) on delete cascade,
  export_path text not null,
  manifest_path text not null,
  created_at text not null
);

create table if not exists submissions (
  id integer primary key,
  finding_id integer not null references findings(id) on delete cascade,
  destination text not null,
  submitted_at text not null,
  reference_id text not null default '',
  status text not null,
  reward_amount real,
  reward_currency text not null default '',
  resolution_notes text not null default ''
);

create table if not exists tasks (
  id integer primary key,
  related_type text not null,
  related_id integer not null,
  title text not null,
  due_at text not null,
  status text not null default 'open',
  automation_source text not null default 'manual'
);

create table if not exists activity_log (
  id integer primary key,
  actor text not null,
  event_type text not null,
  related_type text not null,
  related_id integer not null,
  details_json text not null,
  created_at text not null
);
