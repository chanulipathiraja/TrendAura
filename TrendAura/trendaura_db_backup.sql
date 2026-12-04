-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: trendaura_db
-- ------------------------------------------------------
-- Server version	8.4.7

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

--
-- Current Database: `trendaura_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `trendaura_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `trendaura_db`;

--
-- Table structure for table `addresses`
--

DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addresses` (
  `address_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `full_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line1` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line2` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`address_id`),
  KEY `user_id` (`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addresses`
--

LOCK TABLES `addresses` WRITE;
/*!40000 ALTER TABLE `addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin_credentials`
--

DROP TABLE IF EXISTS `admin_credentials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_credentials` (
  `id` int NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_credentials`
--

LOCK TABLES `admin_credentials` WRITE;
/*!40000 ALTER TABLE `admin_credentials` DISABLE KEYS */;
INSERT INTO `admin_credentials` VALUES (1,'$2b$10$oc8twQyKjoEM9LfxNcPsMOCtoYhaKtRG.67VPikA/aqVHiCu0VA9.','2026-12-03 17:19:56');
/*!40000 ALTER TABLE `admin_credentials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brands` (
  `brand_id` int NOT NULL AUTO_INCREMENT,
  `brand_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Active','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  PRIMARY KEY (`brand_id`),
  UNIQUE KEY `brand_name` (`brand_name`)
) ENGINE=MyISAM AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brands`
--

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (1,'Nike',NULL,NULL,'Active'),(2,'Adidas',NULL,NULL,'Active'),(3,'Puma',NULL,NULL,'Active'),(4,'Zara',NULL,NULL,'Active'),(5,'H&M',NULL,NULL,'Active'),(6,'TrendAura',NULL,NULL,'Active'),(7,'Delicate Me',NULL,NULL,'Active'),(8,'L\'Oreal Paris',NULL,NULL,'Active');
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart`
--

DROP TABLE IF EXISTS `cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart` (
  `cart_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  PRIMARY KEY (`cart_id`),
  KEY `user_id` (`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart`
--

LOCK TABLES `cart` WRITE;
/*!40000 ALTER TABLE `cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `cart_item_id` int NOT NULL AUTO_INCREMENT,
  `cart_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int DEFAULT '1',
  PRIMARY KEY (`cart_item_id`),
  KEY `cart_id` (`cart_id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `category_id` int NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=MyISAM AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Men',NULL),(2,'Women',NULL),(3,'Kids',NULL),(4,'Shoes',NULL),(5,'Accessories',NULL),(6,'Beauty','Beauty and skincare products');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `coupon_id` int NOT NULL AUTO_INCREMENT,
  `coupon_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_percentage` int DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('Active','Expired') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  PRIMARY KEY (`coupon_id`),
  UNIQUE KEY `coupon_code` (`coupon_code`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `order_item_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,37,1,2850.00),(2,2,12,1,3500.00),(3,3,49,1,3150.00),(4,4,93,1,4950.00),(5,4,96,1,3750.00),(6,4,74,1,3450.00),(7,4,91,2,1750.00),(8,4,68,1,1250.00),(9,5,91,1,1750.00),(10,5,68,1,1250.00),(11,6,67,1,2450.00),(12,7,90,1,1350.00),(13,8,38,1,3100.00),(14,9,60,1,6500.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `order_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `order_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` enum('Pending','Processing','Shipped','Delivered','Cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `total_amount` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,6,'2026-12-03 18:13:40','Pending',2850.00),(2,6,'2026-12-03 18:14:42','Pending',3500.00),(3,4,'2026-12-03 18:39:27','Pending',3150.00),(4,7,'2026-12-03 23:40:14','Pending',16900.00),(5,7,'2026-12-03 23:46:24','Pending',3000.00),(6,7,'2026-12-03 23:49:24','Pending',2450.00),(7,7,'2026-12-04 00:01:24','Pending',1350.00),(8,7,'2026-12-04 00:29:22','Pending',3100.00),(9,7,'2026-12-04 00:29:58','Pending',6500.00);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_otps`
--

DROP TABLE IF EXISTS `password_reset_otps`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_otps` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `otp_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reset_email` (`email`(250))
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_otps`
--

LOCK TABLES `password_reset_otps` WRITE;
/*!40000 ALTER TABLE `password_reset_otps` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_otps` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `payment_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `payment_method` enum('Cash on Delivery','Card','Bank Transfer') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` enum('Pending','Paid','Failed') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `amount` decimal(10,2) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  PRIMARY KEY (`payment_id`),
  KEY `order_id` (`order_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `image_id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_primary` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`image_id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (2,4,'1795160572509-937018.jpg',1),(3,5,'1795160656430-527025.jpg',1),(4,6,'1795161458327-664517.jpg',1),(5,7,'1795193486365-400492.jpg',1),(6,8,'1795193546452-190934.jpg',1),(7,9,'1795193610385-869260.jpg',1),(8,10,'1795193731947-855196.jpg',1),(9,11,'1795193789540-671305.jpg',1),(10,12,'1795193859271-556833.jpg',1),(11,13,'1795194598208-89937.png',1),(12,14,'1795194660483-647157.jpg',1),(13,15,'1795194721939-400530.jpg',1),(14,16,'1795195058872-126700.jpg',1),(15,17,'1795195189018-395382.jpg',1),(16,18,'1795195269550-732696.jpg',1),(17,19,'1795279275828-396065.jpg',1),(18,20,'1795279362083-676225.jpg',1),(19,21,'1795279455720-980781.png',1),(20,22,'1795279794202-283410.jpg',1),(21,23,'1795279916177-864334.jpg',1),(22,24,'1795456529040-679793.png',1),(23,25,'1795456591842-108979.jpg',1),(24,26,'1795934825319-856861.png',1),(25,27,'1795935394173-739896.jpg',1),(37,39,'1795938231173-451050.jpg',1),(27,29,'1795935602530-493021.jpg',1),(28,30,'1795935800799-966523.png',1),(29,31,'1795935893416-161481.jpg',1),(30,32,'1795936900752-154887.jpg',1),(31,33,'1795936990489-578291.jpg',1),(32,34,'1795937096848-949539.jpg',1),(33,35,'1795937253100-935924.jpg',1),(35,37,'1795937414809-655859.png',1),(36,38,'1795937525745-888838.jpg',1),(38,40,'1795938325093-353789.jpg',1),(39,41,'1795938550716-621737.jpg',1),(40,42,'1795957331115-791256.jpg',1),(41,43,'1795957486051-862292.jpg',1),(42,44,'1795957675220-94208.jpg',1),(43,45,'1795957824681-228161.jpg',1),(44,46,'1795957940935-110196.jpg',1),(46,47,'1795958492591-490446.jpg',1),(47,47,'1795958492606-242044.jpg',0),(48,48,'1795958756413-11783.jpg',1),(49,49,'1795958915933-776661.jpg',1),(50,50,'1795959010435-462387.jpg',1),(51,51,'1796054788593-59712.jpg',1),(52,52,'1796054847368-517369.jpg',1),(53,53,'1796054934655-83285.jpg',1),(55,55,'1796304947047-437814.jpg',1),(56,56,'1796305031115-766695.jpg',1),(57,57,'1796305185577-560743.jpg',1),(58,58,'1796305276365-226959.jpg',1),(59,59,'1796305385502-372091.jpg',1),(60,60,'1796305452043-411456.jpg',1),(61,61,'1796305553584-169375.jpg',1),(62,62,'1796305656709-842958.jpg',1),(63,63,'1796305773247-442957.jpg',1),(64,64,'1796306069806-292222.jpg',1),(65,65,'1796306133852-217660.jpg',1),(66,66,'1796306193443-636356.jpg',1),(67,67,'1796306247608-302587.jpg',1),(68,68,'1796306310123-213213.jpg',1),(69,69,'1796306379659-797602.jpg',1),(70,70,'1796306802802-948101.jpg',1),(71,71,'1796306880205-440461.jpg',1),(72,72,'1796306992453-490861.jpg',1),(73,73,'1796308408486-907854.jpg',1),(74,74,'1796308498455-519611.png',1),(75,75,'1796308588474-34750.jpg',1),(76,76,'1796308681839-625031.jpg',1),(77,77,'1796308770631-346277.jpg',1),(78,78,'1796308857130-242872.jpg',1),(79,79,'1796308954500-587330.jpg',1),(80,80,'1796309038569-682473.jpg',1),(81,81,'1796309137550-440751.jpg',1),(82,82,'1796309210342-654324.jpg',1),(83,83,'1796309288674-470528.jpg',1),(84,84,'1796312683640-567587.jpg',1),(85,85,'1796312754896-115736.jpg',1),(86,86,'1796312816392-36387.jpg',1),(87,87,'1796312877751-11339.jpg',1),(88,88,'1796312932601-172925.jpg',1),(89,89,'1796313003239-827103.jpg',1),(90,90,'1796313044365-602171.jpg',1),(91,89,'1796313065867-747449.jpg',0),(92,91,'1796313628469-312184.jpg',1),(93,92,'1796313918731-477972.jpg',1),(94,93,'1796314069219-856092.png',1),(95,94,'1796314159091-164788.jpg',1),(96,95,'1796314275552-712567.jpg',1),(97,96,'1796314367592-992881.jpg',1),(98,97,'1796314458588-410438.jpg',1);
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_options`
--

DROP TABLE IF EXISTS `product_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_options` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `option_type` enum('color','size') COLLATE utf8mb4_unicode_ci NOT NULL,
  `option_value` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_product_option` (`product_id`,`option_type`,`option_value`)
) ENGINE=MyISAM AUTO_INCREMENT=507 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_options`
--

LOCK TABLES `product_options` WRITE;
/*!40000 ALTER TABLE `product_options` DISABLE KEYS */;
INSERT INTO `product_options` VALUES (1,19,'color','Yellow','2026-11-21 16:41:16'),(2,19,'color','Blue','2026-11-21 16:41:16'),(3,19,'size','M','2026-11-21 16:41:16'),(4,19,'size','L','2026-11-21 16:41:16'),(5,19,'size','XS','2026-11-21 16:41:16'),(6,19,'size','S','2026-11-21 16:41:16'),(259,20,'size','S','2026-12-02 16:32:54'),(258,20,'size','XS','2026-12-02 16:32:54'),(257,20,'color','White','2026-12-02 16:32:54'),(255,20,'color','Black','2026-12-02 16:32:54'),(256,20,'color','Blue','2026-12-02 16:32:54'),(14,21,'color','Red','2026-11-21 16:44:15'),(15,21,'size','XS','2026-11-21 16:44:15'),(16,21,'size','S','2026-11-21 16:44:15'),(17,21,'size','M','2026-11-21 16:44:15'),(18,21,'size','L','2026-11-21 16:44:15'),(19,22,'color','Black','2026-11-21 16:49:54'),(20,22,'size','XS','2026-11-21 16:49:54'),(21,22,'size','S','2026-11-21 16:49:54'),(22,22,'size','M','2026-11-21 16:49:54'),(23,22,'size','L','2026-11-21 16:49:54'),(60,23,'size','XL','2026-11-29 06:36:39'),(59,23,'size','L','2026-11-29 06:36:39'),(58,23,'color','Green','2026-11-29 06:36:39'),(57,23,'color','White','2026-11-29 06:36:39'),(56,23,'color','Blue','2026-11-29 06:36:39'),(55,23,'color','Black','2026-11-29 06:36:39'),(32,24,'color','Red','2026-11-23 17:55:29'),(33,24,'color','Black','2026-11-23 17:55:29'),(34,24,'color','Blue','2026-11-23 17:55:29'),(35,24,'color','Pink','2026-11-23 17:55:29'),(36,24,'size','M','2026-11-23 17:55:29'),(37,24,'size','L','2026-11-23 17:55:29'),(38,24,'size','XL','2026-11-23 17:55:29'),(39,24,'size','XXL','2026-11-23 17:55:29'),(53,25,'size','XXL','2026-11-29 06:36:20'),(52,25,'size','XL','2026-11-29 06:36:20'),(51,25,'size','L','2026-11-29 06:36:20'),(50,25,'color','White','2026-11-29 06:36:20'),(45,18,'color','Green','2026-11-24 17:18:37'),(46,18,'color','Cream','2026-11-24 17:18:37'),(47,18,'size','L','2026-11-24 17:18:37'),(48,18,'size','S','2026-11-24 17:18:37'),(49,18,'size','XS','2026-11-24 17:18:37'),(54,25,'size','XXXL','2026-11-29 06:36:20'),(61,23,'size','XXL','2026-11-29 06:36:39'),(62,23,'size','XXXL','2026-11-29 06:36:39'),(63,26,'color','Pink','2026-11-29 06:47:05'),(64,26,'color','White','2026-11-29 06:47:05'),(65,26,'color','LightBlue','2026-11-29 06:47:05'),(66,26,'size','S','2026-11-29 06:47:05'),(67,26,'size','M','2026-11-29 06:47:05'),(68,26,'size','XL','2026-11-29 06:47:05'),(69,26,'size','XXL','2026-11-29 06:47:05'),(70,26,'size','L','2026-11-29 06:47:05'),(71,27,'color','Sage Green','2026-11-29 06:56:34'),(72,27,'size','M','2026-11-29 06:56:34'),(73,27,'size','L','2026-11-29 06:56:34'),(74,27,'size','S','2026-11-29 06:56:34'),(75,27,'size','XL','2026-11-29 06:56:34'),(76,27,'size','XXL','2026-11-29 06:56:34'),(173,39,'size','XXL','2026-11-29 07:49:40'),(170,39,'size','M','2026-11-29 07:49:40'),(171,39,'size','L','2026-11-29 07:49:40'),(172,39,'size','XL','2026-11-29 07:49:40'),(83,29,'color','Cream','2026-11-29 07:00:02'),(84,29,'color','Pink','2026-11-29 07:00:02'),(85,29,'color','Coral','2026-11-29 07:00:02'),(86,29,'size','S','2026-11-29 07:00:02'),(87,29,'size','M','2026-11-29 07:00:02'),(88,29,'size','L','2026-11-29 07:00:02'),(89,29,'size','XL','2026-11-29 07:00:02'),(90,29,'size','XXL','2026-11-29 07:00:02'),(91,29,'size','XXXL','2026-11-29 07:00:02'),(92,30,'color','Blue','2026-11-29 07:03:20'),(93,30,'color','White','2026-11-29 07:03:20'),(94,30,'size','S','2026-11-29 07:03:20'),(95,30,'size','M','2026-11-29 07:03:20'),(96,30,'size','L','2026-11-29 07:03:20'),(97,30,'size','XL','2026-11-29 07:03:20'),(98,31,'color','Blue','2026-11-29 07:04:53'),(99,31,'color','Black','2026-11-29 07:04:53'),(100,31,'size','S','2026-11-29 07:04:53'),(101,31,'size','M','2026-11-29 07:04:53'),(102,31,'size','L','2026-11-29 07:04:53'),(103,31,'size','XL','2026-11-29 07:04:53'),(104,32,'color','White','2026-11-29 07:21:40'),(105,32,'color','Pink','2026-11-29 07:21:40'),(106,33,'color','DarkGreen','2026-11-29 07:23:10'),(107,33,'size','S','2026-11-29 07:23:10'),(108,33,'size','M','2026-11-29 07:23:10'),(109,33,'size','L','2026-11-29 07:23:10'),(110,33,'size','XL','2026-11-29 07:23:10'),(118,34,'size','M','2026-11-29 07:25:18'),(117,34,'size','S','2026-11-29 07:25:18'),(116,34,'color','Black','2026-11-29 07:25:18'),(119,34,'size','L','2026-11-29 07:25:18'),(120,34,'size','XL','2026-11-29 07:25:18'),(121,35,'color','Rust Orange','2026-11-29 07:27:33'),(122,35,'color','Brown','2026-11-29 07:27:33'),(123,35,'color','Cream','2026-11-29 07:27:33'),(124,35,'size','S','2026-11-29 07:27:33'),(125,35,'size','M','2026-11-29 07:27:33'),(126,35,'size','L','2026-11-29 07:27:33'),(127,35,'size','XL','2026-11-29 07:27:33'),(506,97,'size','XXXL','2026-12-03 18:12:25'),(505,97,'size','XXL','2026-12-03 18:12:25'),(504,97,'size','XL','2026-12-03 18:12:25'),(134,37,'color','White','2026-11-29 07:30:14'),(135,37,'color','Blue','2026-11-29 07:30:14'),(136,38,'color','White','2026-11-29 07:32:05'),(137,38,'color','Blue','2026-11-29 07:32:05'),(138,38,'size','S','2026-11-29 07:32:05'),(139,38,'size','M','2026-11-29 07:32:05'),(140,38,'size','L','2026-11-29 07:32:05'),(141,38,'size','XL','2026-11-29 07:32:05'),(142,38,'size','XXL','2026-11-29 07:32:05'),(143,38,'size','XXXL','2026-11-29 07:32:05'),(169,39,'color','Beige','2026-11-29 07:49:40'),(168,39,'color','Taupe','2026-11-29 07:49:40'),(164,40,'size','M','2026-11-29 07:49:23'),(163,40,'size','S','2026-11-29 07:49:23'),(162,40,'color','SkyBlue','2026-11-29 07:49:23'),(156,41,'color','Green','2026-11-29 07:49:10'),(157,41,'color','Beige','2026-11-29 07:49:10'),(158,41,'size','S','2026-11-29 07:49:10'),(159,41,'size','M','2026-11-29 07:49:10'),(160,41,'size','L','2026-11-29 07:49:10'),(161,41,'size','XL','2026-11-29 07:49:10'),(165,40,'size','L','2026-11-29 07:49:23'),(166,40,'size','XL','2026-11-29 07:49:23'),(167,40,'size','XXL','2026-11-29 07:49:23'),(174,42,'color','Navy Blue','2026-11-29 13:02:11'),(175,42,'color','White','2026-11-29 13:02:11'),(176,42,'size','S','2026-11-29 13:02:11'),(177,42,'size','M','2026-11-29 13:02:11'),(178,42,'size','L','2026-11-29 13:02:11'),(179,42,'size','XL','2026-11-29 13:02:11'),(180,42,'size','XXL','2026-11-29 13:02:11'),(181,42,'size','XXXL','2026-11-29 13:02:11'),(182,43,'color','Sky Blue','2026-11-29 13:04:46'),(183,43,'size','M','2026-11-29 13:04:46'),(184,43,'size','L','2026-11-29 13:04:46'),(185,43,'size','XL','2026-11-29 13:04:46'),(186,43,'size','XXL','2026-11-29 13:04:46'),(187,43,'size','XXXL','2026-11-29 13:04:46'),(188,44,'color','Cream','2026-11-29 13:07:55'),(189,44,'color','Blue','2026-11-29 13:07:55'),(190,44,'size','M','2026-11-29 13:07:55'),(191,44,'size','L','2026-11-29 13:07:55'),(192,44,'size','XXL','2026-11-29 13:07:55'),(193,44,'size','XXXL','2026-11-29 13:07:55'),(194,44,'size','XL','2026-11-29 13:07:55'),(195,45,'color','Cream','2026-11-29 13:10:24'),(196,45,'color','Navy Blue','2026-11-29 13:10:24'),(197,45,'size','M','2026-11-29 13:10:24'),(198,45,'size','L','2026-11-29 13:10:24'),(199,45,'size','XL','2026-11-29 13:10:24'),(200,45,'size','XXL','2026-11-29 13:10:24'),(201,45,'size','XXXL','2026-11-29 13:10:24'),(202,46,'color','Cream','2026-11-29 13:12:20'),(203,46,'color','Green','2026-11-29 13:12:20'),(204,46,'size','M','2026-11-29 13:12:20'),(205,46,'size','L','2026-11-29 13:12:20'),(206,46,'size','XL','2026-11-29 13:12:20'),(207,46,'size','XXL','2026-11-29 13:12:20'),(208,46,'size','XXXL','2026-11-29 13:12:20'),(229,47,'color','Mint Green','2026-11-29 13:26:30'),(230,47,'size','L','2026-11-29 13:26:30'),(231,47,'size','XL','2026-11-29 13:26:30'),(232,47,'size','XXL','2026-11-29 13:26:30'),(228,47,'color','Cream','2026-11-29 13:26:30'),(221,48,'color','Cream','2026-11-29 13:25:56'),(222,48,'color','Blue','2026-11-29 13:25:56'),(223,48,'size','M','2026-11-29 13:25:56'),(224,48,'size','L','2026-11-29 13:25:56'),(225,48,'size','XL','2026-11-29 13:25:56'),(226,48,'size','XXL','2026-11-29 13:25:56'),(227,48,'size','XXXL','2026-11-29 13:25:56'),(233,47,'size','XXXL','2026-11-29 13:26:30'),(234,49,'color','Black','2026-11-29 13:28:35'),(235,49,'color','Beige','2026-11-29 13:28:35'),(236,49,'size','S','2026-11-29 13:28:35'),(237,49,'size','M','2026-11-29 13:28:35'),(238,49,'size','L','2026-11-29 13:28:35'),(239,49,'size','XL','2026-11-29 13:28:35'),(240,49,'size','XXL','2026-11-29 13:28:35'),(251,50,'size','L','2026-12-02 16:32:42'),(250,50,'size','M','2026-12-02 16:32:42'),(249,50,'color','Beige','2026-12-02 16:32:42'),(248,50,'color','Navy Blue','2026-12-02 16:32:42'),(252,50,'size','XL','2026-12-02 16:32:42'),(253,50,'size','XXL','2026-12-02 16:32:42'),(254,50,'size','XXXL','2026-12-02 16:32:42'),(260,20,'size','M','2026-12-02 16:32:54'),(261,20,'size','L','2026-12-02 16:32:54'),(262,56,'color','Purple','2026-12-03 13:37:11'),(263,56,'color','Mint Green','2026-12-03 13:37:11'),(264,56,'color','Cream','2026-12-03 13:37:11'),(265,56,'color','Navy Blue','2026-12-03 13:37:11'),(266,57,'color','Pink','2026-12-03 13:39:45'),(267,57,'color','Purple','2026-12-03 13:39:45'),(268,57,'color','Sky Blue','2026-12-03 13:39:45'),(269,58,'color','Pink','2026-12-03 13:41:16'),(270,58,'color','Navy Blue','2026-12-03 13:41:16'),(271,59,'color','Pink','2026-12-03 13:43:05'),(272,59,'color','Mint Green','2026-12-03 13:43:05'),(273,59,'color','Purple','2026-12-03 13:43:05'),(345,61,'color','Pink','2026-12-03 14:13:28'),(346,61,'color','Orange','2026-12-03 14:13:28'),(344,63,'color','Brown','2026-12-03 14:13:04'),(343,63,'color','Black','2026-12-03 14:13:04'),(340,64,'color','Mustard','2026-12-03 14:12:49'),(337,64,'color','Brown','2026-12-03 14:12:49'),(338,64,'color','Red','2026-12-03 14:12:49'),(339,64,'color','Pink','2026-12-03 14:12:49'),(335,65,'color','Cream','2026-12-03 14:12:36'),(333,66,'color','Cream','2026-12-03 14:12:23'),(330,68,'color','Purple','2026-12-03 14:11:58'),(331,68,'color','Cream','2026-12-03 14:11:58'),(292,69,'color','White','2026-12-03 13:59:39'),(293,69,'color','Yellow','2026-12-03 13:59:39'),(294,69,'color','Sky Blue','2026-12-03 13:59:39'),(295,69,'color','Baby Pink','2026-12-03 13:59:39'),(296,70,'color','White','2026-12-03 14:06:42'),(297,70,'color','Black','2026-12-03 14:06:42'),(298,71,'color','Black','2026-12-03 14:08:00'),(299,71,'color','Brown','2026-12-03 14:08:00'),(300,71,'color','White','2026-12-03 14:08:00'),(301,71,'color','Purple','2026-12-03 14:08:00'),(302,71,'color','Pink','2026-12-03 14:08:00'),(320,72,'color','Sky Blue','2026-12-03 14:11:11'),(319,72,'color','Brown','2026-12-03 14:11:11'),(318,72,'color','Red','2026-12-03 14:11:11'),(316,72,'color','Purple','2026-12-03 14:11:11'),(317,72,'color','Baby Pink','2026-12-03 14:11:11'),(315,72,'color','Pink','2026-12-03 14:11:11'),(321,72,'color','Navy Blue','2026-12-03 14:11:11'),(322,72,'color','Green','2026-12-03 14:11:11'),(323,72,'color','Forest Green','2026-12-03 14:11:11'),(324,72,'color','Yellow','2026-12-03 14:11:11'),(325,72,'color','Mustard','2026-12-03 14:11:11'),(326,72,'color','Orange','2026-12-03 14:11:11'),(332,68,'color','Pink','2026-12-03 14:11:58'),(334,66,'color','Baby Pink','2026-12-03 14:12:23'),(336,65,'color','Baby Pink','2026-12-03 14:12:36'),(341,64,'color','Orange','2026-12-03 14:12:49'),(342,64,'color','Maroon','2026-12-03 14:12:49'),(347,61,'color','Brown','2026-12-03 14:13:28'),(348,73,'color','Black','2026-12-03 14:33:28'),(349,73,'color','White','2026-12-03 14:33:28'),(350,73,'color','Blue','2026-12-03 14:33:28'),(351,73,'color','Cream','2026-12-03 14:33:28'),(352,73,'size','S','2026-12-03 14:33:28'),(353,73,'size','XS','2026-12-03 14:33:28'),(354,73,'size','M','2026-12-03 14:33:28'),(355,73,'size','L','2026-12-03 14:33:28'),(356,74,'color','White','2026-12-03 14:34:58'),(357,74,'color','Black','2026-12-03 14:34:58'),(358,74,'color','Sky Blue','2026-12-03 14:34:58'),(359,74,'size','XS','2026-12-03 14:34:58'),(360,74,'size','S','2026-12-03 14:34:58'),(361,74,'size','M','2026-12-03 14:34:58'),(362,74,'size','L','2026-12-03 14:34:58'),(363,75,'color','Black','2026-12-03 14:36:28'),(364,75,'color','White','2026-12-03 14:36:28'),(365,75,'color','Navy Blue','2026-12-03 14:36:28'),(366,75,'color','Blue','2026-12-03 14:36:28'),(367,75,'size','XS','2026-12-03 14:36:28'),(368,75,'size','S','2026-12-03 14:36:28'),(369,75,'size','M','2026-12-03 14:36:28'),(370,75,'size','L','2026-12-03 14:36:28'),(371,76,'color','White','2026-12-03 14:38:01'),(372,76,'color','Cream','2026-12-03 14:38:01'),(373,76,'color','Black','2026-12-03 14:38:01'),(374,76,'size','XS','2026-12-03 14:38:01'),(375,76,'size','S','2026-12-03 14:38:01'),(376,76,'size','M','2026-12-03 14:38:01'),(377,76,'size','L','2026-12-03 14:38:01'),(378,77,'color','White','2026-12-03 14:39:30'),(379,77,'color','Black','2026-12-03 14:39:30'),(380,77,'color','Cream','2026-12-03 14:39:30'),(381,77,'size','XS','2026-12-03 14:39:30'),(382,77,'size','S','2026-12-03 14:39:30'),(383,77,'size','M','2026-12-03 14:39:30'),(384,77,'size','L','2026-12-03 14:39:30'),(385,78,'color','Cream','2026-12-03 14:40:57'),(386,78,'color','Black','2026-12-03 14:40:57'),(387,78,'color','Navy Blue','2026-12-03 14:40:57'),(388,78,'size','XS','2026-12-03 14:40:57'),(389,78,'size','S','2026-12-03 14:40:57'),(390,78,'size','M','2026-12-03 14:40:57'),(391,78,'size','L','2026-12-03 14:40:57'),(392,79,'color','Navy Blue','2026-12-03 14:42:34'),(393,79,'color','Black','2026-12-03 14:42:34'),(394,79,'size','XS','2026-12-03 14:42:34'),(395,79,'size','S','2026-12-03 14:42:34'),(396,79,'size','M','2026-12-03 14:42:34'),(397,79,'size','L','2026-12-03 14:42:34'),(398,80,'color','Navy Blue','2026-12-03 14:43:58'),(399,80,'color','Black','2026-12-03 14:43:58'),(400,80,'color','Cream','2026-12-03 14:43:58'),(401,80,'size','XS','2026-12-03 14:43:58'),(402,80,'size','S','2026-12-03 14:43:58'),(403,80,'size','M','2026-12-03 14:43:58'),(404,80,'size','L','2026-12-03 14:43:58'),(405,81,'color','White','2026-12-03 14:45:37'),(406,81,'color','Black','2026-12-03 14:45:37'),(407,81,'color','Cream','2026-12-03 14:45:37'),(408,81,'color','Blue','2026-12-03 14:45:37'),(409,81,'size','XS','2026-12-03 14:45:37'),(410,81,'size','S','2026-12-03 14:45:37'),(411,81,'size','M','2026-12-03 14:45:37'),(412,81,'size','L','2026-12-03 14:45:37'),(413,82,'color','Black','2026-12-03 14:46:50'),(414,82,'color','Yellow','2026-12-03 14:46:50'),(415,82,'size','XS','2026-12-03 14:46:50'),(416,82,'size','S','2026-12-03 14:46:50'),(417,82,'size','M','2026-12-03 14:46:50'),(418,82,'size','L','2026-12-03 14:46:50'),(419,83,'color','Black','2026-12-03 14:48:08'),(420,83,'color','Yellow','2026-12-03 14:48:08'),(421,83,'color','Purple','2026-12-03 14:48:08'),(422,83,'color','Olive Green','2026-12-03 14:48:08'),(423,83,'color','Navy Blue','2026-12-03 14:48:08'),(424,83,'size','XS','2026-12-03 14:48:08'),(425,83,'size','S','2026-12-03 14:48:08'),(426,83,'size','M','2026-12-03 14:48:08'),(427,83,'size','L','2026-12-03 14:48:08'),(428,84,'size','38','2026-12-03 15:44:43'),(429,84,'size','37','2026-12-03 15:44:43'),(430,84,'size','36','2026-12-03 15:44:43'),(431,85,'color','White','2026-12-03 15:45:54'),(432,85,'color','Blue','2026-12-03 15:45:54'),(433,85,'color','Yellow','2026-12-03 15:45:54'),(434,85,'color','Pink','2026-12-03 15:45:54'),(435,85,'color','Purple','2026-12-03 15:45:54'),(436,86,'color','White','2026-12-03 15:46:56'),(437,86,'color','Cream','2026-12-03 15:46:56'),(438,86,'color','Pink','2026-12-03 15:46:56'),(439,87,'color','Black','2026-12-03 15:47:57'),(440,87,'color','Pink','2026-12-03 15:47:57'),(441,87,'color','Purple','2026-12-03 15:47:57'),(442,88,'color','Red','2026-12-03 15:48:52'),(443,88,'color','Pink','2026-12-03 15:48:52'),(444,88,'color','Black','2026-12-03 15:48:52'),(448,89,'color','White','2026-12-03 15:51:05'),(449,89,'color','Black','2026-12-03 15:51:05'),(450,89,'color','Blue','2026-12-03 15:51:05'),(459,93,'color','Yellow','2026-12-03 16:07:49'),(458,93,'color','Brown','2026-12-03 16:07:49'),(457,93,'color','Navy Blue','2026-12-03 16:07:49'),(456,93,'color','White','2026-12-03 16:07:49'),(460,93,'color','Pink','2026-12-03 16:07:49'),(461,93,'size','M','2026-12-03 16:07:49'),(462,93,'size','L','2026-12-03 16:07:49'),(463,93,'size','XL','2026-12-03 16:07:49'),(464,93,'size','XXL','2026-12-03 16:07:49'),(465,93,'size','XXXL','2026-12-03 16:07:49'),(466,94,'color','White','2026-12-03 16:09:19'),(467,94,'color','Blue','2026-12-03 16:09:19'),(468,94,'color','Black','2026-12-03 16:09:19'),(469,94,'size','S','2026-12-03 16:09:19'),(470,94,'size','M','2026-12-03 16:09:19'),(471,94,'size','L','2026-12-03 16:09:19'),(472,94,'size','XL','2026-12-03 16:09:19'),(473,94,'size','XXL','2026-12-03 16:09:19'),(474,94,'size','XXXL','2026-12-03 16:09:19'),(475,95,'color','Black','2026-12-03 16:11:15'),(476,95,'color','Grey','2026-12-03 16:11:15'),(477,95,'size','30','2026-12-03 16:11:15'),(478,95,'size','32','2026-12-03 16:11:15'),(479,95,'size','34','2026-12-03 16:11:15'),(480,95,'size','36','2026-12-03 16:11:15'),(481,95,'size','40','2026-12-03 16:11:15'),(482,96,'color','White','2026-12-03 16:12:47'),(483,96,'color','Blue','2026-12-03 16:12:47'),(484,96,'color','Black','2026-12-03 16:12:47'),(485,96,'size','M','2026-12-03 16:12:47'),(486,96,'size','L','2026-12-03 16:12:47'),(487,96,'size','XL','2026-12-03 16:12:47'),(488,96,'size','XXL','2026-12-03 16:12:47'),(489,96,'size','XXXL','2026-12-03 16:12:47'),(503,97,'size','L','2026-12-03 18:12:25'),(502,97,'size','M','2026-12-03 18:12:25'),(501,97,'color','Yellow','2026-12-03 18:12:25'),(500,97,'color','Black','2026-12-03 18:12:25'),(499,97,'color','White','2026-12-03 18:12:25'),(498,97,'color','Cream','2026-12-03 18:12:25');
/*!40000 ALTER TABLE `product_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `product_id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `brand_id` int DEFAULT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `discount_price` decimal(10,2) DEFAULT '0.00',
  `sku` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stock` int DEFAULT '0',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thumbnail` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Active','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  `featured` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `sku` (`sku`),
  KEY `category_id` (`category_id`),
  KEY `idx_products_brand_id` (`brand_id`)
) ENGINE=InnoDB AUTO_INCREMENT=98 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (4,6,8,'Luxury Skincare Gift Set',NULL,'Enjoy a luxurious skincare experience with this elegant skincare gift set. Perfect for your daily beauty routine or as a thoughtful gift for someone special.',4500.00,3999.00,'LUXU-19140',60,'1795160572509-937018.jpg','1795160572509-937018.jpg','Active',0,'2026-11-20 07:42:52','2026-11-20 07:42:52'),(5,6,8,'Kyran Face Cream',NULL,'Keep your skin looking soft and nourished with Kyran Face Cream. Its smooth texture makes application easy and helps maintain a fresh, healthy-looking appearance.',2800.00,2299.00,'KYRA-60739',50,'1795160656430-527025.jpg','1795160656430-527025.jpg','Active',0,'2026-11-20 07:44:16','2026-11-20 07:44:16'),(6,6,8,'Moisturizing Night Cream',NULL,'Give your skin extra care with this moisturizing night cream. Its rich texture helps keep your skin feeling soft, hydrated and comfortable throughout the night.',2500.00,0.00,'MOIS-34279',150,'1795161458327-664517.jpg','1795161458327-664517.jpg','Active',0,'2026-11-20 07:57:38','2026-11-20 16:49:23'),(7,6,8,'Pink Diamond Perfume',NULL,'Make every moment special with this beautiful pink diamond-inspired perfume. Its elegant bottle design makes it a stylish addition to your personal fragrance collection.',3500.00,0.00,'PINK-49905',50,'1795193486365-400492.jpg','1795193486365-400492.jpg','Active',0,'2026-11-20 16:51:26','2026-11-20 16:51:26'),(8,6,8,'Hydrating Body Lotion',NULL,'Enjoy soft and smooth skin with this hydrating body lotion. Its lightweight texture spreads easily and helps keep your skin moisturized throughout the day.',2200.00,0.00,'HYDR-61827',40,'1795193546452-190934.jpg','1795193546452-190934.jpg','Active',0,'2026-11-20 16:52:26','2026-11-20 16:52:26'),(9,6,8,'Luxury Men\'s Perfume',NULL,'Complete your style with this luxury men\'s fragrance. Designed for a confident and sophisticated look, it is suitable for everyday wear and special occasions.',3800.00,0.00,'LUXU-57048',60,'1795193610385-869260.jpg','1795193610385-869260.jpg','Active',0,'2026-11-20 16:53:30','2026-11-20 16:53:30'),(10,6,8,'Golden Serum',NULL,'Add a touch of elegance to your fragrance collection with this golden oud-inspired serum. Its luxurious presentation makes it a wonderful choice .',3800.00,0.00,'GOLD-26410',98,'1795193731947-855196.jpg','1795193731947-855196.jpg','Active',0,'2026-11-20 16:55:31','2026-11-20 16:55:31'),(11,6,7,'Golden Glow Body Oil',NULL,'Give your skin a beautiful glow with this golden body oil. Its easy-to-apply formula adds a touch of luxury to your daily body care routine.',2800.00,0.00,'GOLD-40579',65,'1795193789540-671305.jpg','1795193789540-671305.jpg','Active',0,'2026-11-20 16:56:29','2026-11-20 16:56:29'),(12,6,7,'Natural Skincare Set',NULL,'Enjoy a refreshing beauty routine with this natural-inspired skincare set. A lovely collection for anyone who enjoys taking care of their skin every day.',3500.00,0.00,'NATU-30428',62,'1795193859271-556833.jpg','1795193859271-556833.jpg','Active',0,'2026-11-20 16:57:39','2026-12-03 12:44:42'),(13,5,6,'Elegant Gold Statement Earrings',NULL,'Complete your look with these elegant gold-tone statement earrings. Their decorative design makes them suitable for parties, celebrations and special occasions.',1800.00,0.00,'ELEG-29367',56,'1795194598208-89937.png','1795194598208-89937.png','Active',0,'2026-11-20 17:09:58','2026-11-20 17:09:58'),(14,5,6,'Crystal Necklace & Earrings Set',NULL,'Add timeless elegance to your outfit with this beautiful crystal necklace and matching earrings set. Perfect for weddings, parties and glamorous occasions.',2000.00,0.00,'CRYS-86872',75,'1795194660483-647157.jpg','1795194660483-647157.jpg','Active',0,'2026-11-20 17:11:00','2026-11-20 17:11:00'),(15,5,6,'Golden Bangles Set',NULL,'Enhance your traditional and modern outfits with this beautiful golden bangle set. Its elegant appearance makes it suitable for celebrations and everyday styling.',3000.00,0.00,'GOLD-66716',67,'1795194721939-400530.jpg','1795194721939-400530.jpg','Active',0,'2026-11-20 17:12:01','2026-11-30 14:06:05'),(16,5,6,'Pearl Flower Earrings',NULL,'Add a delicate touch to your jewellery collection with these beautiful pearl flower earrings. Their elegant floral design complements both casual and formal outfits.',1800.00,0.00,'PEAR-34696',23,'1795195058872-126700.jpg','1795195058872-126700.jpg','Inactive',0,'2026-11-20 17:17:38','2026-12-02 16:16:23'),(17,5,6,'Golden Anklet Set',NULL,'Complete your style with this elegant golden anklet set. Its attractive design adds a beautiful finishing touch to your footwear and fashion looks.',1500.00,0.00,'GOLD-89520',25,'1795195189018-395382.jpg','1795195189018-395382.jpg','Active',0,'2026-11-20 17:19:49','2026-11-20 17:19:49'),(18,3,4,'Girls Denim Overall Outfit',NULL,'Dress your little one in style with this adorable denim overall outfit. Its cute design is perfect for casual outings, family gatherings and everyday wear.',3000.00,0.00,'GIRL-67442',100,'1795195269550-732696.jpg','1795195269550-732696.jpg','Active',0,'2026-11-20 17:21:09','2026-11-20 17:21:09'),(19,3,4,'Girls Yellow Top & Denim Skirt',NULL,'Make every day brighter with this cute yellow top and denim skirt outfit. A lovely choice for casual outings and comfortable everyday styling.',2400.00,0.00,'GIRL-44004',20,'1795279275828-396065.jpg','1795279275828-396065.jpg','Active',0,'2026-11-21 16:41:15','2026-11-21 16:41:15'),(20,3,4,'Girls Denim Skirt Outfit',NULL,'Give your little fashionista a stylish look with this adorable denim skirt outfit. Perfect for outings, playdates and casual occasions.',1400.00,0.00,'GIRL-10963',5,'1795279362083-676225.jpg','1795279362083-676225.jpg','Inactive',0,'2026-11-21 16:42:42','2026-12-02 16:32:54'),(21,2,4,'Girls Red Party Outfit',NULL,'Make special occasions memorable with this beautiful red party outfit for girls. Its charming design is perfect for celebrations, birthdays and family events.',1200.00,0.00,'GIRL-77352',4,'1795279455720-980781.png','1795279455720-980781.png','Active',0,'2026-11-21 16:44:15','2026-11-21 16:44:15'),(22,3,4,'Girls Black Top & Denim Skirt',NULL,'Give your little one a trendy look with this black top and denim skirt combination. A stylish outfit for casual outings and everyday fashion.',2800.00,0.00,'GIRL-59196',50,'1795279794202-283410.jpg','1795279794202-283410.jpg','Active',0,'2026-11-21 16:49:54','2026-11-21 16:49:54'),(23,1,4,'Men\'s Casual Jacket Outfit',NULL,'Upgrade your everyday style with this men\'s casual jacket outfit. Its modern combination creates a smart and relaxed look for outings and casual occasions.',4200.00,4000.00,'MEN-20079',68,'1795279916177-864334.jpg','1795279916177-864334.jpg','Active',0,'2026-11-21 16:51:56','2026-11-29 06:36:39'),(24,2,4,'Women\'s Casual Co-ord Set',NULL,'Enjoy effortless everyday styling with this fashionable women\'s co-ord set. Its coordinated design creates a stylish look for casual outings and relaxed occasions',3500.00,0.00,'WOME-13049',20,'1795456529040-679793.png','1795456529040-679793.png','Active',0,'2026-11-23 17:55:29','2026-11-23 17:55:29'),(25,1,4,'Men\'s White Casual Jacket',NULL,'Complete your modern wardrobe with this fashionable white casual jacket. Its versatile design makes it easy to style for different occasions.',4500.00,4200.00,'MEN-94444',10,'1795456591842-108979.jpg','1795456591842-108979.jpg','Active',0,'2026-11-23 17:56:31','2026-11-30 13:32:42'),(26,2,4,'Pink Tie-Shoulder Top & Strawberry Cardigan Set',NULL,'Cute and stylish women\'s outfit featuring a pink tie-shoulder crop top, strawberry-patterned knit cardigan, and light blue wide-leg jeans. Perfect for casual outings and everyday fashion.',8500.00,0.00,'PINK-64983',75,'1795934825319-856861.png','1795934825319-856861.png','Active',0,'2026-11-29 06:47:05','2026-11-29 06:47:05'),(27,2,4,'Sage Green Elegant Crop Top',NULL,'Elegant sage green crop top with stylish pleated sleeves and a flattering square neckline. A perfect choice for casual and semi-formal looks.',6500.00,0.00,'SAGE-49686',60,'1795935394173-739896.jpg','1795935394173-739896.jpg','Active',0,'2026-11-29 06:56:34','2026-11-29 06:56:34'),(29,2,4,'Floral Off-Shoulder Mini Dress',NULL,'Stylish floral mini dress featuring an off-shoulder design, layered ruffles, and a comfortable elastic waist. Perfect for parties, dates, and summer outings.',3400.00,0.00,'FLOR-66140',63,'1795935675534-902263.jpg','1795935675534-902263.jpg','Active',0,'2026-11-29 07:00:02','2026-11-29 07:01:15'),(30,2,4,'Denim Corset Style Women\'s Outfit',NULL,'Trendy denim corset-inspired outfit paired with a white puff-sleeve blouse and wide-leg jeans. A fashionable combination for stylish everyday looks.',3600.00,0.00,'DENI-51794',50,'1795935800799-966523.png','1795935800799-966523.png','Active',0,'2026-11-29 07:03:20','2026-11-29 07:03:20'),(31,2,4,'Denim Corset Mini Dress',NULL,'Modern denim mini dress with a corset-inspired bodice and stylish contrast black sleeves. Designed for a chic and youthful appearance.',6500.00,0.00,'DENI-71913',23,'1795935893416-161481.jpg','1795935893416-161481.jpg','Active',0,'2026-11-29 07:04:53','2026-11-29 07:04:53'),(32,2,4,'Elegant Floral White Saree',NULL,'Elegant white saree featuring delicate pink and purple floral prints with a graceful drape. Suitable for celebrations, special occasions, and traditional events.',3500.00,0.00,'ELEG-66368',60,'1795936900752-154887.jpg','1795936900752-154887.jpg','Active',0,'2026-11-29 07:21:40','2026-11-29 07:21:40'),(33,2,4,'Green Layered Ruffle Mini Dress',NULL,'Beautiful dark green mini dress featuring a wrap-style bodice, adjustable straps, and layered ruffle skirt. Perfect for parties and evening outings.',4500.00,0.00,'GREE-20055',56,'1795936990489-578291.jpg','1795936990489-578291.jpg','Inactive',0,'2026-11-29 07:23:10','2026-11-29 07:23:10'),(34,2,4,'Black Tie-Shoulder Crop Top',NULL,'Stylish black crop top with elegant shoulder ties and a fitted design. Easy to pair with skirts, shorts, and jeans for a trendy look.',3200.00,0.00,'BLAC-96899',52,'1795937096848-949539.jpg','1795937096848-949539.jpg','Inactive',0,'2026-11-29 07:24:56','2026-11-29 07:25:18'),(35,2,4,'Rust Floral Printed Maxi Skirt',NULL,'Elegant rust-orange maxi skirt featuring beautiful traditional-inspired prints and a flowing silhouette. Perfect for casual, office, and elegant everyday styling.',4100.00,0.00,'RUST-15222',56,'1795937253100-935924.jpg','1795937253100-935924.jpg','Active',0,'2026-11-29 07:27:33','2026-11-29 07:27:33'),(37,2,4,'White Blue Floral Embroidered Saree',NULL,'Elegant white saree featuring delicate blue floral embroidery and a beautiful scalloped border. Ideal for special occasions and graceful traditional styling.',2850.00,0.00,'WHIT-25783',38,'1795937414809-655859.png','1795937414809-655859.png','Active',0,'2026-11-29 07:30:14','2026-12-03 12:43:40'),(38,2,4,'Blue Floral Puff-Sleeve Mini Dress',NULL,'Charming mini dress featuring a delicate blue floral print, puff sleeves, sweetheart neckline, and fitted waist. Perfect for summer outings, dates, and casual occasions.',3100.00,0.00,'BLUE-53487',41,'1795937525745-888838.jpg','1795937525745-888838.jpg','Active',0,'2026-11-29 07:32:05','2026-12-03 18:59:22'),(39,1,4,'Taupe Ribbed Polo Shirt',NULL,'Elegant ribbed polo shirt with a soft texture, short sleeves, and a modern fitted silhouette. Ideal for smart casual and everyday styling.',3500.00,0.00,'TAUP-73341',10,'1795938231173-451050.jpg','1795938231173-451050.jpg','Active',0,'2026-11-29 07:43:51','2026-11-29 07:49:40'),(40,1,4,'Sky Blue Casual Shirt',NULL,'Lightweight sky blue button-down shirt with a relaxed fit and long sleeves. A fresh and versatile choice for casual outings and summer wear.',3600.00,0.00,'SKY-13320',15,'1795938325093-353789.jpg','1795938325093-353789.jpg','Active',0,'2026-11-29 07:45:25','2026-11-29 07:49:23'),(41,1,4,'Green & Beige Checkered Shirt',NULL,'Trendy checkered casual shirt with a stylish combination of green and beige tones. Features a button-down front and relaxed fit for effortless everyday fashion.',3900.00,0.00,'GREE-92112',69,'1795938550716-621737.jpg','1795938550716-621737.jpg','Active',0,'2026-11-29 07:49:10','2026-11-29 07:49:10'),(42,1,4,'Navy Floral Casual Shirt',NULL,'Stylish navy blue short-sleeve shirt featuring a tropical floral print. Perfect for beach holidays, summer outings, and relaxed casual occasions.',3100.00,0.00,'NAVY-66595',63,'1795957331115-791256.jpg','1795957331115-791256.jpg','Active',0,'2026-11-29 13:02:11','2026-11-29 13:02:11'),(43,1,4,'Teal Blue Casual Shirt',NULL,'Modern teal blue long-sleeve shirt with a clean button-down design and comfortable relaxed fit. Easy to pair with white, beige, or black trousers.',2800.00,0.00,'TEAL-15703',56,'1795957486051-862292.jpg','1795957486051-862292.jpg','Active',0,'2026-11-29 13:04:46','2026-11-29 13:04:46'),(44,1,4,'Cream Ombre Denim Overshirt',NULL,'Fashionable ombre-style overshirt with a subtle cream-to-blue gradient, double chest pockets, and a relaxed silhouette. A unique layering piece for contemporary casual outfits.',3600.00,0.00,'CREA-22374',35,'1795957675220-94208.jpg','1795957675220-94208.jpg','Active',0,'2026-11-29 13:07:55','2026-11-29 13:07:55'),(45,1,4,'Cream Ombre Denim Overshirt',NULL,'Fashionable ombre-style overshirt with a subtle cream-to-blue gradient, double chest pockets, and a relaxed silhouette. A unique layering piece for contemporary casual outfits.',3600.00,3400.00,'CREA-34333',35,'1795957824681-228161.jpg','1795957824681-228161.jpg','Active',0,'2026-11-29 13:10:24','2026-11-29 13:10:24'),(46,1,4,'Brooklyn Varsity Sweatshirt',NULL,'Classic varsity-inspired sweatshirt featuring Brooklyn lettering and contrasting green ribbed trims. Designed for a comfortable and stylish streetwear look.',2900.00,0.00,'BROO-30997',42,'1795957940935-110196.jpg','1795957940935-110196.jpg','Active',0,'2026-11-29 13:12:20','2026-11-29 13:12:20'),(47,1,4,'Olive Green Oversized Hoodie',NULL,'Comfortable oversized hoodie in a muted olive green shade. Features a classic hood, adjustable drawstrings, and a spacious front pocket for a relaxed streetwear style.',2950.00,0.00,'GREE-72576',25,'1795958492591-490446.jpg','1795958492591-490446.jpg','Active',0,'2026-11-29 13:13:58','2026-11-29 13:26:30'),(48,1,4,'Cream Layered Sweatshirt',NULL,'Minimal cream sweatshirt styled with a light blue striped shirt for a layered look. A versatile piece for casual outings and relaxed everyday wear.',2800.00,0.00,'CREA-94069',69,'1795958756413-11783.jpg','1795958756413-11783.jpg','Active',0,'2026-11-29 13:25:56','2026-11-29 13:25:56'),(49,1,4,'Graphic Oversized T-Shirt',NULL,'Trendy oversized graphic T-shirt featuring a bold artistic print. Designed with a relaxed fit and short sleeves, making it perfect for modern streetwear outfits.',3150.00,0.00,'GRAP-53199',67,'1795958915933-776661.jpg','1795958915933-776661.jpg','Active',0,'2026-11-29 13:28:35','2026-12-03 13:09:27'),(50,1,6,'Anime Graphic Summer Outfit',NULL,'Stylish anime-inspired graphic T-shirt featuring a bold character print and modern streetwear design. Perfect for casual wear and anime-inspired fashion looks.',3550.00,0.00,'ANIM-36457',75,'1795959010435-462387.jpg','1795959010435-462387.jpg','Inactive',0,'2026-11-29 13:30:10','2026-12-02 16:32:42'),(51,6,8,'Dot & Key Cica Face Wash',NULL,'A refreshing gel face wash enriched with Cica, salicylic acid and green tea. Helps cleanse the skin, remove excess oil and keep your face feeling fresh and clean.',3500.00,0.00,'DOT-42527',7,'1796054788593-59712.jpg','1796054788593-59712.jpg','Inactive',0,'2026-11-30 16:06:28','2026-12-02 18:39:38'),(52,6,8,'Delicate Rice Water Shampoo',NULL,'A gentle shampoo enriched with rice water and flax seeds. Helps cleanse the scalp, smooth hair and leave it feeling soft, fresh and manageable.',3400.00,0.00,'DELI-92216',68,'1796054847368-517369.jpg','1796054847368-517369.jpg','Inactive',0,'2026-11-30 16:07:27','2026-12-02 15:42:37'),(53,6,8,'L’Oréal Hyaluron Moisture Conditioner',NULL,'A hydrating conditioner enriched with hyaluronic acid. Helps detangle dry hair, lock in moisture and leave hair smooth, soft and shiny.',2800.00,2650.00,'LOR-72599',98,'1796054934655-83285.jpg','1796054934655-83285.jpg','Active',0,'2026-11-30 16:08:54','2026-12-03 07:02:42'),(55,6,8,'Scalp Oil Applicator Bottle – 10ml',NULL,'Mess-free scalp oil applicator with measurement markings. Helps distribute hair oil evenly with precise control.',1250.00,0.00,'SCAL-15824',50,'1796304947047-437814.jpg','1796304947047-437814.jpg','Active',0,'2026-12-03 13:35:47','2026-12-03 13:35:47'),(56,6,8,'Silicone Scalp Massager Brush',NULL,'Soft silicone bristles gently massage the scalp while shampooing, helping remove buildup and distribute shampoo.',850.00,0.00,'SILI-38067',85,'1796305031115-766695.jpg','1796305031115-766695.jpg','Active',0,'2026-12-03 13:37:11','2026-12-03 13:37:11'),(57,6,8,'Microfiber Hair Drying Towel',NULL,'Soft and absorbent hair towel wrap with button fastening. Helps dry hair comfortably after bathing.',950.00,0.00,'MICR-48861',78,'1796305185577-560743.jpg','1796305185577-560743.jpg','Active',0,'2026-12-03 13:39:45','2026-12-03 13:39:45'),(58,6,8,'Spa Headband & Wristband Set',NULL,'Soft fluffy headband and wristbands to keep hair and sleeves dry during skincare and face washing.',1150.00,0.00,'SPA-13484',78,'1796305276365-226959.jpg','1796305276365-226959.jpg','Active',0,'2026-12-03 13:41:16','2026-12-03 13:41:16'),(59,6,8,'Silicone Travel Beauty Container',NULL,'Compact reusable silicone container with a stylish design. Convenient for carrying small beauty and personal-care essentials.',750.00,0.00,'SILI-10840',85,'1796305385502-372091.jpg','1796305385502-372091.jpg','Active',0,'2026-12-03 13:43:05','2026-12-03 13:43:05'),(60,6,8,'LED Facial Beauty Mask',NULL,'Wearable LED beauty mask designed for at-home skincare routines. Check the device\'s light modes and specifications before listing.',6500.00,0.00,'LED-41492',94,'1796305452043-411456.jpg','1796305452043-411456.jpg','Active',0,'2026-12-03 13:44:12','2026-12-03 18:59:58'),(61,6,8,'Nude Matte Lipstick',NULL,'Elegant nude-brown lipstick for everyday makeup. Adds a smooth, stylish finish to your lips.',1250.00,0.00,'NUDE-74751',78,'1796305553584-169375.jpg','1796305553584-169375.jpg','Active',0,'2026-12-03 13:45:53','2026-12-03 14:13:28'),(62,6,8,'Black Volume Mascara',NULL,'Easy-to-apply mascara designed to enhance the appearance of lashes and create a defined eye look.',1450.00,0.00,'BLAC-88593',58,'1796305656709-842958.jpg','1796305656709-842958.jpg','Active',0,'2026-12-03 13:47:36','2026-12-03 14:13:17'),(63,6,8,'Precision Liquid Eyeliner',NULL,'Fine-tip eyeliner pen for creating clean lines and elegant eye makeup looks.',1150.00,0.00,'PREC-61321',63,'1796305773247-442957.jpg','1796305773247-442957.jpg','Active',0,'2026-12-03 13:49:33','2026-12-03 14:13:04'),(64,6,8,'Long-Lasting Lip Liner Pencil',NULL,'Smooth lip liner available in multiple nude and pink shades to define and shape lips.',650.00,0.00,'LONG-71695',36,'1796306069806-292222.jpg','1796306069806-292222.jpg','Active',0,'2026-12-03 13:54:29','2026-12-03 14:12:49'),(65,6,8,'Compact Pressed Face Powder',NULL,'Lightweight pressed powder for a neat makeup finish and convenient touch-ups throughout the day.',1450.00,0.00,'COMP-23178',85,'1796306133852-217660.jpg','1796306133852-217660.jpg','Active',0,'2026-12-03 13:55:33','2026-12-03 14:12:36'),(66,6,8,'Lightweight Liquid Foundation',NULL,'Smooth liquid foundation designed to provide an even-looking complexion with a natural makeup finish.',2250.00,0.00,'LIGH-84678',75,'1796306193443-636356.jpg','1796306193443-636356.jpg','Active',0,'2026-12-03 13:56:33','2026-12-03 14:12:23'),(67,6,8,'Professional Nude Eyeshadow Palette',NULL,'Multi-shade eyeshadow palette with neutral, pink and brown tones for everyday and party makeup.',2450.00,0.00,'PROF-11970',85,'1796306247608-302587.jpg','1796306247608-302587.jpg','Active',0,'2026-12-03 13:57:27','2026-12-03 18:19:24'),(68,6,8,'Makeup Blender Sponge Set',NULL,'Soft beauty sponges for blending foundation, concealer and other liquid or cream makeup products.',1250.00,0.00,'MAKE-58989',73,'1796306310123-213213.jpg','1796306310123-213213.jpg','Active',0,'2026-12-03 13:58:30','2026-12-03 18:16:24'),(69,5,8,'Elegant Floral Hair Claw Clip',NULL,'Beautiful flower-inspired hair accessory for buns, ponytails and elegant everyday hairstyles.',950.00,0.00,'ELEG-11659',5,'1796306379659-797602.jpg','1796306379659-797602.jpg','Active',0,'2026-12-03 13:59:39','2026-12-03 13:59:39'),(70,5,8,'Pearl Floral Hair Clip',NULL,'Stylish gold-tone floral hair accessory with pearl details. Perfect for parties and special occasions.',1250.00,0.00,'PEAR-32305',50,'1796306802802-948101.jpg','1796306802802-948101.jpg','Active',0,'2026-12-03 14:06:42','2026-12-03 14:06:42'),(71,5,8,'Fashion Printed Hair Scarf',NULL,'Trendy printed scarf that can be styled as a head wrap, hair accessory or fashion statement.',850.00,0.00,'FASH-84101',2,'1796306880205-440461.jpg','1796306880205-440461.jpg','Active',0,'2026-12-03 14:08:00','2026-12-03 14:08:00'),(72,6,8,'Expressie Colour Nail Polish',NULL,'Colourful nail polish collection available in different shades for creating beautiful manicures.',750.00,0.00,'EXPR-23775',50,'1796306992453-490861.jpg','1796306992453-490861.jpg','Active',0,'2026-12-03 14:09:52','2026-12-03 14:11:11'),(73,3,6,'Girls Chic Plaid Skirt Outfit',NULL,'Black long-sleeve top with a stylish black and white plaid skirt. A trendy outfit for casual outings and special occasions.',2350.00,0.00,'GIRL-86970',50,'1796308408486-907854.jpg','1796308408486-907854.jpg','Active',0,'2026-12-03 14:33:28','2026-12-03 14:33:28'),(74,3,6,'Girls Street Style Graphic Set',NULL,'Stylish graphic crop-style T-shirt paired with comfortable wide-leg black trousers. Perfect for a modern casual look.',3450.00,0.00,'GIRL-28158',84,'1796308498455-519611.png','1796308498455-519611.png','Active',0,'2026-12-03 14:34:58','2026-12-03 18:10:14'),(75,3,6,'Girls Varsity Jacket & Skirt Set',NULL,'Sporty varsity-style jacket with a matching pleated skirt. A cute and fashionable everyday outfit.',3850.00,0.00,'GIRL-12689',25,'1796308588474-34750.jpg','1796308588474-34750.jpg','Active',0,'2026-12-03 14:36:28','2026-12-03 14:36:28'),(76,3,6,'Girls Elegant Summer Outfit',NULL,'White top with relaxed-fit beige trousers. A comfortable and elegant outfit for sunny days and outings.',3650.00,0.00,'GIRL-89885',36,'1796308681839-625031.jpg','1796308681839-625031.jpg','Active',0,'2026-12-03 14:38:01','2026-12-03 14:38:01'),(77,3,6,'Boys Adventure Casual Set',NULL,'Smart white and black polo-style top paired with comfortable black trousers. Great for everyday adventures.',3250.00,0.00,'BOYS-23288',85,'1796308770631-346277.jpg','1796308770631-346277.jpg','Active',0,'2026-12-03 14:39:30','2026-12-03 14:39:30'),(78,3,6,'Boys Beige Summer Co-ord Set',NULL,'Lightweight beige hooded top with matching shorts. Perfect for relaxed summer days.',3150.00,0.00,'BOYS-53774',45,'1796308857130-242872.jpg','1796308857130-242872.jpg','Active',0,'2026-12-03 14:40:57','2026-12-03 14:40:57'),(79,3,6,'Boys Brave Graphic Tracksuit Set',NULL,'Navy blue graphic T-shirt and matching trousers. A sporty and comfortable outfit for active kids.',3450.00,0.00,'BOYS-55997',52,'1796308954500-587330.jpg','1796308954500-587330.jpg','Active',0,'2026-12-03 14:42:34','2026-12-03 14:42:34'),(80,3,6,'Boys Urban Black Cargo Set',NULL,'Stylish black graphic T-shirt with cargo-style jogger pants. Perfect for a cool streetwear look.',3550.00,0.00,'BOYS-76287',62,'1796309038569-682473.jpg','1796309038569-682473.jpg','Active',0,'2026-12-03 14:43:58','2026-12-03 14:43:58'),(81,3,6,'Boys Classic Plaid Jacket Outfit',NULL,'Grey and white plaid jacket paired with a simple inner shirt and black trousers. A smart casual look for outings.',3950.00,0.00,'BOYS-90715',56,'1796309137550-440751.jpg','1796309137550-440751.jpg','Active',0,'2026-12-03 14:45:37','2026-12-03 14:45:37'),(82,3,6,'Boys Black & Yellow Summer Set',NULL,'Black graphic T-shirt with matching yellow shorts. A vibrant and playful outfit for everyday wear.',2950.00,0.00,'BOYS-43296',69,'1796309210342-654324.jpg','1796309210342-654324.jpg','Active',0,'2026-12-03 14:46:50','2026-12-03 14:46:50'),(83,3,6,'Boys Purple Dino Casual Set',NULL,'Cute purple T-shirt featuring a dinosaur pocket design with matching shorts. Comfortable and playful for little ones.',2850.00,0.00,'BOYS-67703',87,'1796309288674-470528.jpg','1796309288674-470528.jpg','Active',0,'2026-12-03 14:48:08','2026-12-03 14:48:08'),(84,5,8,'Butterfly Chain Ear Cuff',NULL,'Elegant golden butterfly ear cuff featuring delicate dangling chains and butterfly details. A beautiful accessory to add a stylish touch to your everyday or party outfits.',1250.00,0.00,'BUTT-19959',26,'1796312683640-567587.jpg','1796312683640-567587.jpg','Active',0,'2026-12-03 15:44:43','2026-12-03 15:44:43'),(85,5,8,'Pink Rose Ribbon Hair Accessory',NULL,'Beautiful white organza ribbon decorated with pink rose flowers and pearl details. Perfect for weddings, parties, photoshoots and special occasions.',1850.00,0.00,'PINK-94087',77,'1796312754896-115736.jpg','1796312754896-115736.jpg','Active',0,'2026-12-03 15:45:54','2026-12-03 15:45:54'),(86,5,8,'White Pearl Bow Hair Clip',NULL,'A lovely oversized white organza bow with pearl accents and elegant hanging details. Perfect for creating a soft and feminine hairstyle.',1450.00,0.00,'WHIT-76219',88,'1796312816392-36387.jpg','1796312816392-36387.jpg','Active',0,'2026-12-03 15:46:56','2026-12-03 15:46:56'),(87,5,8,'Purple Butterfly Hair Chain',NULL,'Stylish butterfly hair accessories with delicate golden hanging chains. A charming choice for parties, celebrations and fashionable everyday looks.',1250.00,0.00,'PURP-56828',99,'1796312877751-11339.jpg','1796312877751-11339.jpg','Active',0,'2026-12-03 15:47:57','2026-12-03 15:47:57'),(88,5,8,'Red Crystal Floral Hair Band',NULL,'Eye-catching red crystal floral hair accessory designed to add sparkle and elegance to your hairstyle. Ideal for parties and special occasions.',1650.00,0.00,'RED-59904',55,'1796312932601-172925.jpg','1796312932601-172925.jpg','Active',0,'2026-12-03 15:48:52','2026-12-03 15:48:52'),(89,5,8,'Black Floral Luxury Watch',NULL,'Elegant black women\'s watch featuring sparkling crystal details and a beautiful floral bracelet design. A stylish accessory for both casual and party outfits.',2750.00,0.00,'BLAC-60926',44,'1796313003239-827103.jpg','1796313003239-827103.jpg','Active',0,'2026-12-03 15:50:03','2026-12-03 15:50:03'),(90,5,8,'Golden Star Hand Chain',NULL,'Delicate golden hand chain featuring beautiful star charms. A trendy and elegant accessory that adds a unique touch to your style.',1350.00,0.00,'GOLD-41466',32,'1796313044365-602171.jpg','1796313044365-602171.jpg','Active',0,'2026-12-03 15:50:44','2026-12-03 18:31:24'),(91,5,8,'Golden Butterfly Waist Chain',NULL,'Trendy golden waist chain featuring delicate butterfly and decorative chain details. Perfect for styling with skirts, jeans and fashionable outfits.',1750.00,0.00,'GOLD-59596',77,'1796313628469-312184.jpg','1796313628469-312184.jpg','Active',0,'2026-12-03 16:00:28','2026-12-03 18:16:24'),(92,5,8,'Elegant Gold Arm Cuff Collection',NULL,'Beautiful golden upper-arm cuff collection featuring delicate floral, butterfly, moon and pearl-inspired designs. Perfect for parties, weddings and elegant outfits.',1450.00,0.00,'ELEG-53486',68,'1796313918731-477972.jpg','1796313918731-477972.jpg','Active',0,'2026-12-03 16:05:18','2026-12-03 16:05:18'),(93,2,4,'Tie-Shoulder Crop Top & Maxi Skirt Set',NULL,'A stylish two-piece outfit featuring a  ruched crop top with adjustable tie shoulders and a flowy  tiered maxi skirt. Perfect for summer outings and casual occasions.',4950.00,0.00,'TIE-42538',51,'1796314069219-856092.png','1796314069219-856092.png','Active',0,'2026-12-03 16:07:49','2026-12-03 18:10:14'),(94,2,4,'Denim Corset & Wide-Leg Jeans Outfit',NULL,'A fashionable outfit combining a structured denim corset with a white puff-sleeve blouse and light-wash wide-leg jeans. A chic choice for casual outings and stylish everyday looks.',6250.00,0.00,'DENI-22262',58,'1796314159091-164788.jpg','1796314159091-164788.jpg','Active',0,'2026-12-03 16:09:19','2026-12-03 16:09:19'),(95,1,4,'Men\'s Casual Streetwear Set',NULL,'Comfortable men\'s casual streetwear set featuring a black oversized sweatshirt and grey shorts. Perfect for relaxed days, everyday wear and casual outings.',4850.00,0.00,'MEN-32252',27,'1796314275552-712567.jpg','1796314275552-712567.jpg','Active',0,'2026-12-03 16:11:15','2026-12-03 16:11:15'),(96,1,4,'Sleeveless Summer Set',NULL,'Minimal and stylish men\'s two-piece summer set featuring a white sleeveless top and matching shorts. Ideal for casual wear, holidays and relaxed outdoor activities.',3750.00,0.00,'SLEE-68546',57,'1796314367592-992881.jpg','1796314367592-992881.jpg','Active',0,'2026-12-03 16:12:47','2026-12-03 18:10:14'),(97,1,4,'LA Printed Summer Set',NULL,'Trendy beige men\'s summer outfit featuring a sleeveless LA graphic top and matching shorts. Designed for a relaxed streetwear look with a modern casual style.',3950.00,0.00,'LAP-17896',78,'1796314458588-410438.jpg','1796314458588-410438.jpg','Inactive',0,'2026-12-03 16:14:18','2026-12-03 18:12:25');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `return_requests`
--

DROP TABLE IF EXISTS `return_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `return_requests` (
  `return_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `order_id` int NOT NULL,
  `order_item_id` int NOT NULL,
  `product_id` int NOT NULL,
  `product_name` varchar(150) NOT NULL,
  `product_image` varchar(255) DEFAULT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) DEFAULT '0.00',
  `reason` text NOT NULL,
  `customer_name` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text,
  `status` enum('Pending','Approved','Rejected') DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`return_id`),
  UNIQUE KEY `unique_return_order_item` (`order_item_id`),
  KEY `idx_return_user` (`user_id`),
  KEY `idx_return_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `return_requests`
--

LOCK TABLES `return_requests` WRITE;
/*!40000 ALTER TABLE `return_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `return_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `returns`
--

DROP TABLE IF EXISTS `returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `returns` (
  `return_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `order_item_id` int NOT NULL,
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Pending','Approved','Rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`return_id`),
  KEY `idx_return_order` (`order_id`),
  KEY `idx_return_item` (`order_item_id`),
  KEY `idx_return_user` (`user_id`),
  KEY `idx_return_status` (`status`),
  KEY `fk_returns_product` (`product_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `returns`
--

LOCK TABLES `returns` WRITE;
/*!40000 ALTER TABLE `returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `review_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `product_id` int NOT NULL,
  `customer_id` int DEFAULT NULL,
  `customer_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` int DEFAULT NULL,
  `review` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `review_title` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `review_text` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Pending','Approved','Rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`review_id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `reviews_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=MyISAM AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (13,NULL,93,NULL,'Malmuthu',5,'Best','2026-12-03 17:51:53','Skirt','Best','Approved'),(9,NULL,44,NULL,'Kamal',4,'Best','2026-12-02 14:22:44','Tshirt','Best','Approved'),(4,NULL,19,NULL,'Ramani',3,'Like as this picture so beautiful','2026-11-30 09:25:08','Kids Blouse','Like as this picture so beautiful','Approved'),(7,NULL,13,NULL,'Namali',2,'Not bad','2026-11-30 16:28:04','Earrings','Not bad','Approved'),(6,NULL,14,NULL,'Chamari',5,'Same as gold very beautiful','2026-11-30 09:28:07','Necklas','Same as gold very beautiful','Approved'),(10,NULL,18,NULL,'Namal',5,'Good','2026-12-02 14:23:16','Blouse','Good','Approved'),(11,NULL,7,NULL,'Pasindi',4,'Good smell','2026-12-02 14:23:48','Perfume','Good smell','Approved'),(12,NULL,15,NULL,'Chanuthi',2,'Not bad','2026-12-02 14:24:22','Bangle','Not bad','Approved'),(14,NULL,96,NULL,'Chama',5,'Good quality','2026-12-03 17:52:54','Tshirt','Good quality','Approved'),(15,NULL,74,NULL,'Chamari',5,'Beautiful','2026-12-03 17:53:45','Skirt','Beautiful','Approved'),(16,NULL,68,NULL,'Malmuthu',5,'Good','2026-12-03 18:08:16','Makeup Blender','Good','Approved'),(17,NULL,91,NULL,'Malmuthu',5,'Beautiful','2026-12-03 18:08:51','Waist chain','Beautiful','Approved');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `store_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `currency` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'LKR',
  `shipping_method` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Free Shipping',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('admin','customer') COLLATE utf8mb4_unicode_ci DEFAULT 'customer',
  `status` enum('active','blocked') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `reset_password_token` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_password_expires` datetime DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Shamalka','Navod','admin@trendaura.com','$2b$10$XIS9ytq7sAlXT7F4wDKdqeJWBT7bpOQhFgq8rITC64pXVKVTAvSKq','0771234567',NULL,NULL,NULL,'admin','active','2026-08-02 17:20:05','2026-11-23 15:47:31',NULL,NULL),(4,'Kamal','Meegama','meegama@gmail.com','$2b$10$H.LW1KdLVhytwZA6KlT0Ee.r6IqKESMRBwFZ5XXZyCXbUtt95JTaq','0784596323','Agalawaththa','','','customer','active','2026-11-30 16:11:16','2026-12-03 17:41:10','299e3e715961631aadc57eed21433042ce986cbd9f2d2dfc3c7737c1ac7d0bcb','2026-12-04 00:11:10'),(7,'Chanuli','Pathirana','malmuthupathiraja@gmail.com','$2b$10$AMJkD24gwevV8g04jopUIua6yWnJASyXAUOQum86e3VDGeG.nhCDm','0713015752','Mathugama','','','customer','active','2026-12-03 17:42:54','2026-12-03 18:09:09','db6b4aec5da8cec2303c1e3b26a34a5712427875ce442b540c2c02f4c40fed0f','2026-12-04 00:13:14');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlist`
--

DROP TABLE IF EXISTS `wishlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlist` (
  `wishlist_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  PRIMARY KEY (`wishlist_id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlist`
--

LOCK TABLES `wishlist` WRITE;
/*!40000 ALTER TABLE `wishlist` DISABLE KEYS */;
INSERT INTO `wishlist` VALUES (11,3,49),(3,2,21),(4,2,23),(5,2,22),(6,2,12),(7,2,17),(8,2,25),(9,2,11),(12,3,16),(13,3,15),(14,3,11),(64,7,92),(47,6,51),(61,7,72),(60,7,75),(59,7,97),(58,7,94),(57,4,38),(56,4,49),(44,6,38),(45,6,49),(46,6,20),(48,6,16),(49,6,52),(50,6,15),(51,6,12),(52,6,19),(53,6,50),(54,6,37),(55,6,48);
/*!40000 ALTER TABLE `wishlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'trendaura_db'
--

--
-- Dumping routines for database 'trendaura_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04 12:08:29
