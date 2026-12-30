-- book_slot: refuse slots that start within the next 24 hours.
-- Same function as 017 with that one condition changed; grants are kept by
-- "create or replace". A retry of a booking that already succeeded still works.
-- Undo: run the "create or replace function" block of 017 again.

create or replace function public.book_slot(p_slot_id uuid, p_service_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid            uuid := auth.uid();
  v_slot           public.available_slots%rowtype;
  v_c              public.consultations%rowtype;
  v_reservation_id uuid;
begin
  if v_uid is null then
    return jsonb_build_object('success', false, 'error_code', 'NOT_AUTHENTICATED');
  end if;

  -- Serialise calls from the same account, so two tabs cannot book two slots.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('book_slot:' || v_uid::text, 0));

  -- Lock the slot until commit.
  select * into v_slot from public.available_slots where id = p_slot_id for update;
  if not found then
    return jsonb_build_object('success', false, 'error_code', 'SLOT_UNAVAILABLE');
  end if;

  -- Retry of a booking that already succeeded: return it again.
  select * into v_c from public.consultations
   where id = v_slot.consultation_id and user_id = v_uid and slot_id = p_slot_id
     and status not in ('CANCELLED', 'EXPIRED', 'COMPLETED');
  if found then
    select id into v_reservation_id from public.slot_reservations
     where consultation_id = v_c.id and status in ('RESERVED', 'CONFIRMED') limit 1;
    return jsonb_build_object('success', true, 'already_booked', true,
      'consultation_id', v_c.id, 'reservation_id', v_reservation_id,
      'ownership_token', v_c.ownership_token);
  end if;

  if exists (
    select 1
      from public.consultations c
      join public.available_slots s on s.id = c.slot_id and s.consultation_id = c.id
     where c.user_id = v_uid
       and c.status not in ('CANCELLED', 'EXPIRED', 'COMPLETED')
       and s.start_time > now()
  ) then
    return jsonb_build_object('success', false, 'error_code', 'ACTIVE_BOOKING_EXISTS');
  end if;

  if v_slot.status is distinct from 'AVAILABLE'
     or coalesce(v_slot.is_booked, false)
     or v_slot.consultation_id is not null
     or v_slot.start_time <= now() + interval '24 hours'
     or not exists (select 1 from public.specialists sp
                     where sp.id = v_slot.specialist_id and sp.is_active and sp.accepts_new_cases) then
    return jsonb_build_object('success', false, 'error_code', 'SLOT_UNAVAILABLE');
  end if;

  -- The slot row is the authority. A leftover reservation on a free slot
  -- (e.g. after atomic_reschedule moved away from it) must not block it forever.
  update public.slot_reservations
     set status = 'RELEASED', released_at = now()
   where slot_id = p_slot_id and status in ('RESERVED', 'CONFIRMED');

  insert into public.consultations
    (user_id, status, booking_phase, reservation_status, specialist_id, slot_id,
     is_free_consultation, ownership_token)
  values
    (v_uid, 'SLOT_SELECTED', 'REVIEW', 'RESERVED', v_slot.specialist_id, p_slot_id,
     coalesce(p_service_id = 'initial', false), pg_catalog.gen_random_uuid()::text)
  returning * into v_c;

  insert into public.slot_reservations (slot_id, user_id, consultation_id, status, reserved_until)
  values (p_slot_id, v_uid, v_c.id, 'RESERVED', v_slot.start_time)
  returning id into v_reservation_id;

  update public.available_slots
     set status = 'RESERVED', is_booked = true, consultation_id = v_c.id, updated_at = now()
   where id = p_slot_id;

  return jsonb_build_object('success', true, 'already_booked', false,
    'consultation_id', v_c.id, 'reservation_id', v_reservation_id,
    'ownership_token', v_c.ownership_token);

exception
  when unique_violation then
    return jsonb_build_object('success', false, 'error_code', 'SLOT_UNAVAILABLE');
end;
$$;
