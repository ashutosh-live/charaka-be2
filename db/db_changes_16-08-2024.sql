CREATE TABLE `charaka_202207271321`.`additives_plant_replacements_comments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `additives_plant_replacement_id` BIGINT NOT NULL,
  `comment` TEXT NOT NULL,
  `created_by` BIGINT NOT NULL,
  `updated_by` BIGINT NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`));


ALTER TABLE `charaka_202207271321`.`additives_plant_replacements_comments` 
ADD COLUMN `status` TINYINT NULL DEFAULT '1' AFTER `comment`;
