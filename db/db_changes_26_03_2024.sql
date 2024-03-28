ALTER TABLE `charaka_202207271321`.`plants_extractions` 
ADD COLUMN `source_link` TEXT NULL DEFAULT NULL AFTER `preparation`;


CREATE TABLE `charaka_202207271321`.`plants_preparation_source_link` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `plant_extraction_id` BIGINT NOT NULL,
  `plant_id` BIGINT NOT NULL,
  `property_name` VARCHAR(200) NOT NULL,
  `property_type` VARCHAR(200) NOT NULL,
  `property_value` VARCHAR(200) NOT NULL,
  `source_link` TEXT NULL DEFAULT NULL,
  `status` TINYINT NULL DEFAULT '1',
  `created_by` BIGINT NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` BIGINT NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`));


ALTER TABLE `charaka_202207271321`.`plants_preparation_source_link` 
DROP COLUMN `property_value`,
CHANGE COLUMN `property_type` `property_type` VARCHAR(200) NOT NULL AFTER `plant_id`,
CHANGE COLUMN `property_name` `field_name` VARCHAR(200) NOT NULL ;

ALTER TABLE `charaka_202207271321`.`plants_physicochemical_properties` 
ADD COLUMN `water_activity` VARCHAR(50) NULL DEFAULT NULL AFTER `swelling_capacity`;
