create table if not exists specialist_unavailable_dates (
    id uuid primary key default gen_random_uuid(),

    specialist_id uuid not null
        references specialists(id)
        on delete cascade,

    unavailable_date date not null,

    reason text,

    created_at timestamptz not null default now()
);

create unique index if not exists
ux_specialist_unavailable_date
on specialist_unavailable_dates(
    specialist_id,
    unavailable_date
);
