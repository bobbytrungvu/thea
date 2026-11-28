-- migrate:up
-- btree_gist lets one GiST index mix plain equality (therapist_id)
-- with range overlap (the booking time range).
-- The exclusion constraint on bookings needs this.
create extension if not exists btree_gist;

-- migrate:down
drop extension if exists btree_gist;
