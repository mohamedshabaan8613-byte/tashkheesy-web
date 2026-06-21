-- Sprint 3.8
-- Availability Engine
-- Dynamic Slot Generator
-- generate_future_slots(days_ahead integer default 90)
-- Sprint 3.8
-- Availability Engine
-- Migration 016
-- Generate future slots from templates

create or replace function generate_future_slots(
    p_days_ahead integer default 90
)
returns integer
language plpgsql
as
$$
declare
    v_template record;
    v_slot_start timestamptz;
    v_slot_end timestamptz;
    v_current_date date;
    v_inserted_count integer := 0;
begin

    for v_template in
        select
            t.specialist_id,
            t.weekday,
            t.start_time,
            t.end_time,
            s.session_duration_minutes
        from specialist_availability_templates t
        join specialists s
            on s.id = t.specialist_id
        where s.is_active = true
    loop

        for v_current_date in
            select generate_series(
                current_date,
                current_date + (p_days_ahead - 1),
                interval '1 day'
            )::date
        loop

            if extract(dow from v_current_date) <> v_template.weekday then
                continue;
            end if;

            if exists (
                select 1
                from specialist_unavailable_dates ud
                where ud.specialist_id = v_template.specialist_id
                  and ud.unavailable_date = v_current_date
            ) then
                continue;
            end if;

            v_slot_start :=
(
    (
        v_current_date::text
        || ' '
        || v_template.start_time::text
    )::timestamp
    AT TIME ZONE 'Asia/Riyadh'
);
                
                

            loop

                v_slot_end :=
                    v_slot_start
                    + make_interval(
                        mins => v_template.session_duration_minutes
                    );

                exit when v_slot_end >
                    (
                        v_current_date::timestamp
                        + v_template.end_time
                    );

                insert into available_slots (
                    specialist_id,
                    start_time,
                    end_time,
                    status,
                    is_booked
                )
                values (
                    v_template.specialist_id,
                    v_slot_start,
                    v_slot_end,
                    'AVAILABLE',
                    false
                )
                on conflict (
                    specialist_id,
                    start_time
                )
                do nothing;

                if found then
                    v_inserted_count :=
                        v_inserted_count + 1;
                end if;

                v_slot_start := v_slot_end;

            end loop;

        end loop;

    end loop;

    return v_inserted_count;
end;
$$;
