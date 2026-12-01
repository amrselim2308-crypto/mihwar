CREATE TABLE `auth_rate_limits` (
  `bucketKey` varchar(64) NOT NULL,
  `hitCount` int NOT NULL DEFAULT 0,
  `windowStartedAt` timestamp NOT NULL,
  `lockedUntil` timestamp NULL,
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`bucketKey`)
);
