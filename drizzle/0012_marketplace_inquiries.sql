CREATE TABLE `marketplace_inquiries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `inquiryType` enum('seller','buyer') NOT NULL,
  `category` varchar(80) NOT NULL,
  `fullName` varchar(160) NOT NULL,
  `phone` varchar(32) NOT NULL,
  `email` varchar(320) DEFAULT NULL,
  `country` varchar(80) NOT NULL,
  `city` varchar(120) NOT NULL,
  `details` text NOT NULL,
  `contactConsent` boolean NOT NULL,
  `status` enum('new','contacted','closed') NOT NULL DEFAULT 'new',
  `adminNote` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `marketplace_inquiries_status_created_idx` (`status`, `createdAt`),
  KEY `marketplace_inquiries_type_idx` (`inquiryType`, `createdAt`)
);
