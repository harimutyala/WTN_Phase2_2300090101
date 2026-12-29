-- Optional: a dedicated MySQL user instead of root. Run once in MySQL Workbench as root,
-- after replacing the password. Tables are created automatically by the backend (Flyway):
-- library-management-backend/src/main/resources/db/migration/V1__schema.sql

CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'library'@'localhost' IDENTIFIED BY 'replace-with-a-password';
GRANT ALL PRIVILEGES ON library_db.* TO 'library'@'localhost';
FLUSH PRIVILEGES;
