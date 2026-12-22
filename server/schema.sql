CREATE DATABASE IF NOT EXISTS findit CHARACTER SET utf8mb4;
USE findit;
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS users(
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
 password VARCHAR(255) NOT NULL, role ENUM('user','admin') DEFAULT 'user', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS items(
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, type ENUM('lost','found') NOT NULL,
 title VARCHAR(150) NOT NULL, description TEXT, category VARCHAR(50), location VARCHAR(150), event_date DATE, image VARCHAR(255),
 status ENUM('open','returned') DEFAULT 'open', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS claims(
 id INT AUTO_INCREMENT PRIMARY KEY, item_id INT NOT NULL, user_id INT NOT NULL, proof TEXT NOT NULL,
 status ENUM('pending','approved','rejected') DEFAULT 'pending', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS consents(
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, consent_type VARCHAR(40) NOT NULL, version VARCHAR(20) NOT NULL,
 accepted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS images(
 id INT AUTO_INCREMENT PRIMARY KEY, mime VARCHAR(30) NOT NULL, data LONGBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);

-- ===================== SAMPLE DATA (for demo / screenshots / testing) =====================
-- Passwords are bcrypt hashes.  admin@findit.com -> Admin@123   |   all student accounts -> Test@1234
-- INSERT IGNORE makes this file safe to re-run.
INSERT IGNORE INTO users(id,name,email,password,role,created_at) VALUES
 (1,'Admin','admin@findit.com','$2b$10$CLOyvEKckgCzZeHKszzg7.19I02hKkq9Fpj9M7pCE6u9PSzJCV1Ky','admin','2026-09-06 08:00:00'),
 (2,'Sara Alharbi','sara@example.com','$2b$10$Ls97jpH.72Y4EItogtePP.qzH61yBMUZMbgzJB5ic8Kj0z4xt/Y/S','user','2026-09-13 09:15:00'),
 (3,'Omar Alzahrani','omar@example.com','$2b$10$Ls97jpH.72Y4EItogtePP.qzH61yBMUZMbgzJB5ic8Kj0z4xt/Y/S','user','2026-09-14 10:40:00'),
 (4,'Lama Alotaibi','lama@example.com','$2b$10$Ls97jpH.72Y4EItogtePP.qzH61yBMUZMbgzJB5ic8Kj0z4xt/Y/S','user','2026-09-20 12:05:00');

INSERT IGNORE INTO consents(id,user_id,consent_type,version,accepted_at) VALUES
 (1,2,'terms_of_service','1.0','2026-09-13 09:15:00'),(2,2,'privacy_policy','1.0','2026-09-13 09:15:00'),(3,2,'data_collection','1.0','2026-09-13 09:15:00'),
 (4,3,'terms_of_service','1.0','2026-09-14 10:40:00'),(5,3,'privacy_policy','1.0','2026-09-14 10:40:00'),(6,3,'data_collection','1.0','2026-09-14 10:40:00'),
 (7,4,'terms_of_service','1.0','2026-09-20 12:05:00'),(8,4,'privacy_policy','1.0','2026-09-20 12:05:00'),(9,4,'data_collection','1.0','2026-09-20 12:05:00');

INSERT IGNORE INTO items(id,user_id,type,title,description,category,location,event_date,status,created_at) VALUES
 (1,2,'lost','محفظة جلدية بنية','محفظة فيها بطاقة جامعية وبطاقة بنكية، عليها شعار صغير.','Cards & IDs','المكتبة المركزية، الدور الثاني','2026-10-04','open','2026-10-04 13:20:00'),
 (2,3,'found','مفاتيح سيارة تويوتا','لقيتها قرب موقف كلية الحاسب، معها ميدالية على شكل كرة.','Keys','موقف كلية الحاسب','2026-10-05','open','2026-10-05 08:10:00'),
 (3,4,'lost','سماعات لاسلكية بيضاء','علبة السماعات فيها خدش بسيط من الجانب.','Electronics','قاعة المحاضرات 3','2026-10-07','open','2026-10-07 15:00:00'),
 (4,2,'found','حقيبة ظهر سوداء','فيها دفاتر ومقلمة، ما فتحت الجيب الأمامي.','Bags','كافتيريا الطالبات','2026-10-10','returned','2026-10-10 11:30:00'),
 (5,3,'lost','كتاب هندسة البرمجيات','كتاب Sommerville الطبعة العاشرة وفيه ملاحظات بالقلم الأزرق.','Books','معمل الحاسب 204','2026-10-12','open','2026-10-12 09:45:00'),
 (6,4,'found','عباءة سوداء','مطوية ومتروكة على أحد الكراسي.','Clothing','مصلى الطالبات','2026-10-15','open','2026-10-15 14:10:00'),
 (7,2,'lost','ساعة ذكية رمادية','ساعة بسوار رمادي، خلفية الشاشة صورة جبل.','Accessories','ملعب الكلية','2026-10-20','open','2026-10-20 16:25:00'),
 (8,3,'found','بطاقة جامعية','بطاقة باسم طالب، موجودة عندي لين يجي صاحبها.','Cards & IDs','بوابة رقم 2','2026-10-22','open','2026-10-22 07:55:00');

INSERT IGNORE INTO claims(id,item_id,user_id,proof,status,created_at) VALUES
 (1,4,3,'الحقيبة فيها مقلمة زرقاء ودفتر محاضرات مكتوب على غلافه اسمي.','approved','2026-10-11 09:00:00'),
 (2,2,4,'مفتاح تويوتا كورولا 2018 والميدالية كرة سوداء عليها حرف L.','pending','2026-10-06 10:30:00'),
 (3,6,2,'العباءة فيها حرف S مطرز عند الكم الأيسر.','pending','2026-10-16 08:20:00'),
 (4,8,4,'البطاقة تخص صديقتي وأعرف رقمها الجامعي بس ما معي إثبات.','rejected','2026-10-23 12:00:00');
