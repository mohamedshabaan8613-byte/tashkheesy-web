create unique index if not exists
ux_available_slots_specialist_start
on available_slots(
    specialist_id,
    start_time
);
