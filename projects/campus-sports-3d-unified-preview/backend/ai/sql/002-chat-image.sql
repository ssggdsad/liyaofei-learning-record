-- Additive and idempotent; one optional raster image per user message.
CREATE TABLE IF NOT EXISTS ai_message_image (
  message_seq BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  mime ENUM('image/png','image/jpeg') NOT NULL,
  content MEDIUMBLOB NOT NULL,
  CONSTRAINT fk_ai_image_message FOREIGN KEY (message_seq) REFERENCES ai_message(seq) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
