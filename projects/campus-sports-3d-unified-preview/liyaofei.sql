-- 李垚飞 · 24001010723 · 2026-12-01
-- 从隔离验收库导出建表结构，附明确标注的合成行；不导出任何现存记录。
-- 只创建下列独立的数据库，不含 DROP/TRUNCATE。若库存在请停止，不使用 --force。
CREATE DATABASE `liyaofei_course_restore` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `liyaofei_course_restore`;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campus_meta` (
  `meta_key` varchar(40) NOT NULL,
  `meta_value` bigint NOT NULL,
  PRIMARY KEY (`meta_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campus_user` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(24) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `password_hash` varchar(60) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `display_name` varchar(32) NOT NULL,
  `student_id` varchar(24) DEFAULT NULL,
  `account_role` varchar(12) NOT NULL DEFAULT 'STUDENT',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `deleted` tinyint(1) NOT NULL DEFAULT '0',
  `auth_version` int NOT NULL DEFAULT '0',
  `sports` varchar(128) NOT NULL DEFAULT '',
  `notifications` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  CONSTRAINT `campus_user_chk_1` CHECK ((`account_role` in (_utf8mb4'STUDENT',_utf8mb4'ADMIN')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venue` (
  `id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(80) NOT NULL,
  `category` varchar(16) NOT NULL,
  `image_path` varchar(180) NOT NULL,
  `location` varchar(120) NOT NULL,
  `description` varchar(1200) NOT NULL,
  `facilities` json NOT NULL,
  `rules` json NOT NULL,
  `is_open` tinyint(1) NOT NULL DEFAULT '1',
  `deleted` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `ix_venue_search` (`deleted`,`category`,`is_open`),
  CONSTRAINT `venue_chk_1` CHECK ((`category` in (_utf8mb4'跑步',_utf8mb4'篮球',_utf8mb4'羽毛球',_utf8mb4'健身')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venue_slot` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `venue_id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `code` varchar(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `label` varchar(40) NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `capacity` smallint unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_venue_slot` (`venue_id`,`code`),
  CONSTRAINT `fk_slot_venue` FOREIGN KEY (`venue_id`) REFERENCES `venue` (`id`),
  CONSTRAINT `venue_slot_chk_1` CHECK (((`start_time` < `end_time`) and (`capacity` between 1 and 240)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_order` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_id` bigint NOT NULL,
  `venue_id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `slot_code` varchar(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `book_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `venue_name` varchar(80) NOT NULL,
  `status` varchar(12) NOT NULL,
  `active_record` tinyint GENERATED ALWAYS AS ((case when (`status` = _utf8mb4'confirmed') then 1 else NULL end)) STORED,
  `created_at` datetime NOT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_booking_active` (`user_id`,`venue_id`,`slot_code`,`book_date`,`active_record`),
  KEY `ix_booking_capacity` (`venue_id`,`slot_code`,`book_date`,`status`),
  KEY `ix_booking_overlap` (`user_id`,`book_date`,`status`,`start_time`,`end_time`),
  KEY `ix_booking_date` (`book_date`,`status`),
  CONSTRAINT `fk_booking_slot` FOREIGN KEY (`venue_id`, `slot_code`) REFERENCES `venue_slot` (`venue_id`, `code`),
  CONSTRAINT `fk_booking_user` FOREIGN KEY (`user_id`) REFERENCES `campus_user` (`id`),
  CONSTRAINT `booking_order_chk_1` CHECK ((`status` in (_utf8mb4'confirmed',_utf8mb4'cancelled')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity` (
  `id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `venue_id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `title` varchar(80) NOT NULL,
  `category` varchar(16) NOT NULL,
  `image_path` varchar(180) NOT NULL,
  `location` varchar(120) NOT NULL,
  `scheduled_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `capacity` smallint unsigned NOT NULL,
  `sample_enrolled` smallint unsigned NOT NULL DEFAULT '0',
  `status` varchar(12) NOT NULL,
  `description` varchar(1200) NOT NULL,
  `rules` json NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_activity_venue` (`venue_id`),
  CONSTRAINT `fk_activity_venue` FOREIGN KEY (`venue_id`) REFERENCES `venue` (`id`),
  CONSTRAINT `activity_chk_1` CHECK (((`start_time` < `end_time`) and (`sample_enrolled` <= `capacity`))),
  CONSTRAINT `activity_chk_2` CHECK ((`status` in (_utf8mb4'open',_utf8mb4'closed')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_membership` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `activity_id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `favorite` tinyint(1) NOT NULL DEFAULT '0',
  `joined` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_activity_membership` (`user_id`,`activity_id`),
  KEY `fk_membership_activity` (`activity_id`),
  CONSTRAINT `fk_membership_activity` FOREIGN KEY (`activity_id`) REFERENCES `activity` (`id`),
  CONSTRAINT `fk_membership_user` FOREIGN KEY (`user_id`) REFERENCES `campus_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liyaofei_activity_archive` (
  `activity_id` varchar(42) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `archived_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`activity_id`),
  CONSTRAINT `fk_liyaofei_archive_activity` FOREIGN KEY (`activity_id`) REFERENCES `activity` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `liyaofei_user_contact` (
  `user_id` bigint NOT NULL,
  `email` varchar(120) NOT NULL,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_liyaofei_contact_user` FOREIGN KEY (`user_id`) REFERENCES `campus_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_session` (
  `id` char(36) NOT NULL,
  `owner_id` bigint NOT NULL,
  `title` varchar(80) NOT NULL,
  `summary` text NOT NULL,
  `summarized_through` bigint unsigned NOT NULL DEFAULT '0',
  `updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `ix_ai_session_owner` (`owner_id`,`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_message` (
  `seq` bigint unsigned NOT NULL AUTO_INCREMENT,
  `session_id` char(36) NOT NULL,
  `role` enum('user','assistant') NOT NULL,
  `body` text NOT NULL,
  `model` varchar(32) DEFAULT NULL,
  `refs` json DEFAULT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`seq`),
  KEY `ix_ai_message_session` (`session_id`,`seq`),
  CONSTRAINT `fk_ai_message_session` FOREIGN KEY (`session_id`) REFERENCES `ai_session` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_document` (
  `id` char(36) NOT NULL,
  `name` varchar(120) NOT NULL,
  `kind` enum('builtin','txt','pdf') NOT NULL,
  `digest` char(64) NOT NULL,
  `bytes` int unsigned NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `digest` (`digest`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_chunk` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `doc_id` char(36) NOT NULL,
  `ordinal` smallint unsigned NOT NULL,
  `page` smallint unsigned DEFAULT NULL,
  `body` text NOT NULL,
  `embedding` varbinary(4096) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ai_chunk_doc_ordinal` (`doc_id`,`ordinal`),
  CONSTRAINT `fk_ai_chunk_doc` FOREIGN KEY (`doc_id`) REFERENCES `ai_document` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_message_image` (
  `message_seq` bigint unsigned NOT NULL,
  `mime` enum('image/png','image/jpeg') NOT NULL,
  `content` mediumblob NOT NULL,
  PRIMARY KEY (`message_seq`),
  CONSTRAINT `fk_ai_image_message` FOREIGN KEY (`message_seq`) REFERENCES `ai_message` (`seq`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;



-- 合成课程数据：不是原库用户、文件、预约或模型响应。
SET time_zone = '+08:00';
START TRANSACTION;
INSERT INTO campus_meta (meta_key,meta_value) VALUES ('venue_revision',1),('sample_data',0);
INSERT INTO campus_user (id,username,password_hash,display_name,account_role,enabled,created_at)
VALUES (1000001,'restore_fixture',REPEAT('!',60),'合成账号（不可登录）','STUDENT',FALSE,'2026-11-29 08:00:00');
INSERT INTO liyaofei_user_contact (user_id,email) VALUES (1000001,'restore@example.test');
INSERT INTO venue (id,name,category,image_path,location,description,facilities,rules,is_open)
VALUES ('restore-fixture-track','复原验收示例跑道','跑步','images/track.svg','课程示意区','仅用于 SQL 导入验证',JSON_ARRAY('塑胶跑道'),JSON_ARRAY('按标线行进'),TRUE);
INSERT INTO venue_slot (venue_id,code,label,start_time,end_time,capacity)
VALUES ('restore-fixture-track','morning','早间','08:00:00','09:00:00',4);
INSERT INTO booking_order (id,user_id,venue_id,slot_code,book_date,start_time,end_time,venue_name,status,created_at,cancelled_at)
VALUES ('00000000-0000-4000-8000-000000000001',1000001,'restore-fixture-track','morning','2026-11-30','08:00:00','09:00:00','复原验收示例跑道','cancelled','2026-11-29 08:00:00','2026-11-29 09:00:00');
INSERT INTO activity (id,venue_id,title,category,image_path,location,scheduled_date,start_time,end_time,capacity,sample_enrolled,status,description,rules)
VALUES ('restore-fixture-event','restore-fixture-track','SQL 复原样例活动','跑步','images/running.svg','课程示意区','2026-11-30','10:00:00','11:00:00',6,0,'closed','此条合成活动已归档。',JSON_ARRAY('按顺序练习'));
INSERT INTO activity_membership (user_id,activity_id,favorite,joined) VALUES (1000001,'restore-fixture-event',TRUE,TRUE);
INSERT INTO liyaofei_activity_archive (activity_id,archived_at) VALUES ('restore-fixture-event','2026-12-01 00:00:00');
INSERT INTO ai_session (id,owner_id,title,summary) VALUES ('00000000-0000-4000-8000-000000000002',1000001,'SQL 会话样例','');
INSERT INTO ai_message (seq,session_id,role,body) VALUES (1000001,'00000000-0000-4000-8000-000000000002','user','合成导入用消息，不是模型调用记录。');
INSERT INTO ai_message_image (message_seq,mime,content)
VALUES (1000001,'image/png',FROM_BASE64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+XtoYAAAAASUVORK5CYII='));
INSERT INTO ai_document (id,name,kind,digest,bytes)
VALUES ('00000000-0000-4000-8000-000000000003','restore-fixture.txt','txt',SHA2('synthetic-restore-fixture',256),OCTET_LENGTH('合成文字'));
-- 全零向量只演示结构和导入，不是知识库检索证据；应用启动会自行导入和向量化真实公开示例。
INSERT INTO ai_chunk (doc_id,ordinal,page,body,embedding)
VALUES ('00000000-0000-4000-8000-000000000003',1,NULL,'合成文字',UNHEX(REPEAT('00',4096)));
COMMIT;
