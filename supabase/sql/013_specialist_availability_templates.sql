create table if not exists specialist_availability_templates (
    id uuid primary key default gen_random_uuid(),

    specialist_id uuid not null
        references specialists(id)
        on delete cascade,

    weekday smallint not null,

    start_time time not null,

    end_time time not null,

    slot_duration_minutes integer not null default 45,

    is_active boolean not null default true,

    created_at timestamptz not null default now()
);

create unique index if not exists
ux_availability_template
on specialist_availability_templates(
    specialist_id,
    weekday,
    start_time,
    end_time
);
