CREATE TABLE `charaka_202207271321`.`lab_samples_inventory` (
  `id` BIGINT NOT NULL,
  `lab_sample_id` BIGINT NOT NULL,
  `price` VARCHAR(45) NOT NULL,
  `price_unit` VARCHAR(45) NULL DEFAULT NULL,
  `quantity` VARCHAR(45) NULL DEFAULT NULL,
  `quantity_unit` VARCHAR(45) NULL DEFAULT NULL,
  `order_date` VARCHAR(45) NULL DEFAULT NULL,
  `file_path` VARCHAR(145) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `created_by` BIGINT NOT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updated_by` BIGINT NOT NULL,
  PRIMARY KEY (`id`));
  
  
  ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
CHANGE COLUMN `lab_sample_id` `lab_sample_validation_id` BIGINT NOT NULL ;

ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
CHANGE COLUMN `id` `id` BIGINT NOT NULL AUTO_INCREMENT ;


ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
CHANGE COLUMN `inventoryFlag` `inventory_flag` ENUM('credit', 'debit') NULL DEFAULT NULL ;


ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
ADD COLUMN `sample_original_document` VARCHAR(99) NULL DEFAULT NULL AFTER `file_path`;

ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
DROP COLUMN `file_path`;

ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
ADD COLUMN `file_path` VARCHAR(99) NULL AFTER `sample_original_document`;


ALTER TABLE `charaka_202207271321`.`lab_samples_inventory` 
CHANGE COLUMN `lab_sample_validation_id` `lab_sample_id` BIGINT NOT NULL ;
