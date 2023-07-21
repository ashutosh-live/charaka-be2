CREATE TABLE `charaka_202207271321`.`reports-lookup` (
  `id` INT NOT NULL,
  `report_slug` VARCHAR(99) NOT NULL,
  `report_title` VARCHAR(250) NOT NULL,
  `report_for` VARCHAR(45) NOT NULL,
  `status` TINYINT NULL DEFAULT '1',
  `created_by` BIGINT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` BIGINT NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`));

ALTER TABLE `charaka_202207271321`.`reports-lookup` 
RENAME TO  `charaka_202207271321`.`reports_lookup` ;

