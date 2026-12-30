-- 018: close three helper functions that anyone could call for any booking.
-- They run with owner rights and check no ownership. Until book_slot (017) no
-- consultation row could be created, so there was nothing to target.
-- Nothing in the running app calls them; atomic_reschedule is not affected.
-- Undo: grant execute on function public.<name>(<args>) to authenticated;
revoke execute on function public.can_reschedule(uuid, integer) from public, anon, authenticated;
revoke execute on function public.increment_lifecycle_version(uuid) from public, anon, authenticated;
revoke execute on function public.increment_reschedule_count(uuid) from public, anon, authenticated;
