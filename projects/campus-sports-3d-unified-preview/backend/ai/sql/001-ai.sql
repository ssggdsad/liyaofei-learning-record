-- MySQL 8.0; run against campus_motion (or campus_motion_qa). Idempotent additive migration.
CREATE TABLE IF NOT EXISTS ai_session (
  id CHAR(36) NOT NULL PRIMARY KEY,
  owner_id BIGINT NOT NULL,
  title VARCHAR(80) NOT NULL,
  summary TEXT NOT NULL,
  summarized_through BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_ai_session_owner (owner_id, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE IF NOT EXISTS ai_message (
  seq BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  session_id CHAR(36) NOT NULL,
  role ENUM('user','assistant') NOT NULL,
  body TEXT NOT NULL,
  model VARCHAR(32) NULL,
  refs JSON NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_ai_message_session (session_id, seq),
  CONSTRAINT fk_ai_message_session FOREIGN KEY (session_id) REFERENCES ai_session(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE IF NOT EXISTS ai_document (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  kind ENUM('builtin','txt','pdf') NOT NULL,
  digest CHAR(64) NOT NULL UNIQUE,
  bytes INT UNSIGNED NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
CREATE TABLE IF NOT EXISTS ai_chunk (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  doc_id CHAR(36) NOT NULL,
  ordinal SMALLINT UNSIGNED NOT NULL,
  page SMALLINT UNSIGNED NULL,
  body TEXT NOT NULL,
  embedding VARBINARY(4096) NOT NULL,
  UNIQUE KEY uq_ai_chunk_doc_ordinal (doc_id, ordinal),
  CONSTRAINT fk_ai_chunk_doc FOREIGN KEY (doc_id) REFERENCES ai_document(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
