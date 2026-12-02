-- 李垚飞 · 24001010723 · 2026-12-01 · 仅增加归档标记，不改动原数据行。
CREATE TABLE IF NOT EXISTS liyaofei_activity_archive (
    activity_id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    archived_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_liyaofei_archive_activity FOREIGN KEY (activity_id) REFERENCES activity(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
