-- ==============================================================================
-- CAREER LIFT CONSULTANCY - MYSQL DATABASE SCHEMA DUMP
-- Import this file directly via cPanel phpMyAdmin to create all tables instantly!
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Course Table
CREATE TABLE IF NOT EXISTS `Course` (
  `id` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL DEFAULT 'Nursing',
  `duration` VARCHAR(191) NOT NULL DEFAULT '3 Years',
  `eligibility` VARCHAR(191) NOT NULL DEFAULT '10+2 Science',
  `description` TEXT NOT NULL,
  `isPopular` TINYINT(1) NOT NULL DEFAULT 0,
  `wbsccEligible` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. JobPosting Table
CREATE TABLE IF NOT EXISTS `JobPosting` (
  `id` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `companyName` VARCHAR(191) NOT NULL,
  `location` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL DEFAULT 'Healthcare',
  `jobType` VARCHAR(191) NOT NULL DEFAULT 'Full-time',
  `salaryRange` VARCHAR(191) NOT NULL,
  `experience` VARCHAR(191) NOT NULL DEFAULT '0 - 2 Years',
  `openings` INT NOT NULL DEFAULT 1,
  `description` TEXT NOT NULL,
  `requirements` TEXT NOT NULL,
  `isUrgent` TINYINT(1) NOT NULL DEFAULT 1,
  `isActive` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. StudentQuery Table (Leads)
CREATE TABLE IF NOT EXISTS `StudentQuery` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `mobile` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `courseInterested` VARCHAR(191) NOT NULL,
  `currentQualification` VARCHAR(191) NOT NULL,
  `serviceNeeded` VARCHAR(191) NOT NULL DEFAULT 'Counselling',
  `status` VARCHAR(191) NOT NULL DEFAULT 'New',
  `message` TEXT DEFAULT NULL,
  `counselorNotes` TEXT DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. SiteSettings Table
CREATE TABLE IF NOT EXISTS `SiteSettings` (
  `id` VARCHAR(191) NOT NULL DEFAULT 'default',
  `instituteName` VARCHAR(191) NOT NULL DEFAULT 'Career Lift Consultancy',
  `tagline` VARCHAR(191) NOT NULL DEFAULT 'Empowering Careers, Elevating Futures',
  `helplinePhone` VARCHAR(191) NOT NULL DEFAULT '+91 97321 00392',
  `altHelplinePhone` VARCHAR(191) NOT NULL DEFAULT '+91 98835 15830',
  `emailAddress` VARCHAR(191) NOT NULL DEFAULT 'info@careerlift.in',
  `officeAddress` VARCHAR(191) NOT NULL DEFAULT 'Salt Lake Sector V, Kolkata, West Bengal 700091',
  `whatsappNumber` VARCHAR(191) NOT NULL DEFAULT '+919732100392',
  `whatsappSupportAgentName` VARCHAR(191) NOT NULL DEFAULT 'CLC Senior Counsellor',
  `whatsappSupportAgentRole` VARCHAR(191) NOT NULL DEFAULT 'Senior Academic Director',
  `whatsappDefaultMessage` TEXT NOT NULL,
  `announcementBar` TEXT NOT NULL,
  `emergencyNotice` TEXT NOT NULL,
  `heroImageUrl` VARCHAR(191) NOT NULL DEFAULT '',
  `themeMode` VARCHAR(191) NOT NULL DEFAULT 'light',
  `seoTitle` VARCHAR(191) NOT NULL DEFAULT 'Career Lift Consultancy | Education & Job Placement Portal',
  `seoDescription` TEXT NOT NULL,
  `seoKeywords` TEXT NOT NULL,
  `seoAuthor` VARCHAR(191) NOT NULL DEFAULT 'Career Lift Consultancy Team',
  `ogImageUrl` VARCHAR(191) NOT NULL DEFAULT '',
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. StaffUser Table
CREATE TABLE IF NOT EXISTS `StaffUser` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `username` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `role` VARCHAR(191) NOT NULL DEFAULT 'Senior Counsellor',
  `canManageLeads` TINYINT(1) NOT NULL DEFAULT 1,
  `canManageCourses` TINYINT(1) NOT NULL DEFAULT 0,
  `canManageMedia` TINYINT(1) NOT NULL DEFAULT 1,
  `canManageSiteContent` TINYINT(1) NOT NULL DEFAULT 0,
  `canManageStaff` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `StaffUser_username_key` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. CategoryItem Table
CREATE TABLE IF NOT EXISTS `CategoryItem` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'General',
  `description` TEXT DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
