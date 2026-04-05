
-- Delete all dummy data in correct order (respecting foreign keys)
DELETE FROM tickets;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM ticket_categories;
DELETE FROM viewed_events;
DELETE FROM wishlists;
DELETE FROM events;
