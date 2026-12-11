ALTER TABLE chat_requests
  DROP CONSTRAINT IF EXISTS chat_requests_listing_id_buyer_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS one_active_chat_request_per_listing_buyer
  ON chat_requests (listing_id, buyer_id)
  WHERE status IN ('PENDING','ACCEPTED');
