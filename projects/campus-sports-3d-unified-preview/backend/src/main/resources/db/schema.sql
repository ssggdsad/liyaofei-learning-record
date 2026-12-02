-- 李垚飞 · 24001010723 · 2026-12-01 整理
-- MySQL 8.0 / InnoDB. Idempotent schema bootstrap; no DROP or TRUNCATE.
CREATE TABLE IF NOT EXISTS campus_meta (
    meta_key VARCHAR(40) PRIMARY KEY,
    meta_value BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT IGNORE INTO campus_meta (meta_key,meta_value) VALUES ('venue_revision',1),('sample_data',0);

CREATE TABLE IF NOT EXISTS campus_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(24) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
    password_hash VARCHAR(60) CHARACTER SET ascii NOT NULL,
    display_name VARCHAR(32) NOT NULL,
    student_id VARCHAR(24) NULL,
    account_role VARCHAR(12) NOT NULL DEFAULT 'STUDENT',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    auth_version INT NOT NULL DEFAULT 0,
    sports VARCHAR(128) NOT NULL DEFAULT '',
    notifications BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (account_role IN ('STUDENT','ADMIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS venue (
    id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    category VARCHAR(16) NOT NULL,
    image_path VARCHAR(180) NOT NULL,
    location VARCHAR(120) NOT NULL,
    description VARCHAR(1200) NOT NULL,
    facilities JSON NOT NULL,
    rules JSON NOT NULL,
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    INDEX ix_venue_search (deleted, category, is_open),
    CHECK (category IN ('跑步','篮球','羽毛球','健身'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS venue_slot (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    venue_id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    code VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    label VARCHAR(40) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity SMALLINT UNSIGNED NOT NULL,
    CONSTRAINT uq_venue_slot UNIQUE (venue_id, code),
    CONSTRAINT fk_slot_venue FOREIGN KEY (venue_id) REFERENCES venue(id),
    CHECK (start_time < end_time AND capacity BETWEEN 1 AND 240)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS booking_order (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    user_id BIGINT NOT NULL,
    venue_id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    slot_code VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    book_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    venue_name VARCHAR(80) NOT NULL,
    status VARCHAR(12) NOT NULL,
    active_record TINYINT GENERATED ALWAYS AS (CASE WHEN status='confirmed' THEN 1 ELSE NULL END) STORED,
    created_at DATETIME NOT NULL,
    cancelled_at DATETIME NULL,
    CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES campus_user(id),
    CONSTRAINT fk_booking_slot FOREIGN KEY (venue_id,slot_code) REFERENCES venue_slot(venue_id,code),
    CONSTRAINT uq_booking_active UNIQUE (user_id,venue_id,slot_code,book_date,active_record),
    INDEX ix_booking_capacity (venue_id,slot_code,book_date,status),
    INDEX ix_booking_overlap (user_id,book_date,status,start_time,end_time),
    INDEX ix_booking_date (book_date,status),
    CHECK (status IN ('confirmed','cancelled'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS activity (
    id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    venue_id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    title VARCHAR(80) NOT NULL,
    category VARCHAR(16) NOT NULL,
    image_path VARCHAR(180) NOT NULL,
    location VARCHAR(120) NOT NULL,
    scheduled_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity SMALLINT UNSIGNED NOT NULL,
    sample_enrolled SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    status VARCHAR(12) NOT NULL,
    description VARCHAR(1200) NOT NULL,
    rules JSON NOT NULL,
    CONSTRAINT fk_activity_venue FOREIGN KEY (venue_id) REFERENCES venue(id),
    CHECK (start_time < end_time AND sample_enrolled <= capacity),
    CHECK (status IN ('open','closed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS activity_membership (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    activity_id VARCHAR(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    favorite BOOLEAN NOT NULL DEFAULT FALSE,
    joined BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_activity_membership UNIQUE (user_id,activity_id),
    CONSTRAINT fk_membership_user FOREIGN KEY (user_id) REFERENCES campus_user(id),
    CONSTRAINT fk_membership_activity FOREIGN KEY (activity_id) REFERENCES activity(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
