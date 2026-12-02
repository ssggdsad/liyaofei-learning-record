-- 李垚飞 · 24001010723 · 2026-12-01 · 新建可选课程邮箱表，不改动现有账号数据。
CREATE TABLE IF NOT EXISTS liyaofei_user_contact (
    user_id BIGINT PRIMARY KEY,
    email VARCHAR(120) NOT NULL,
    CONSTRAINT fk_liyaofei_contact_user FOREIGN KEY (user_id) REFERENCES campus_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
