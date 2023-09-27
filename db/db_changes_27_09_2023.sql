ALTER TABLE `charaka_202207271321`.`additives` 
ADD COLUMN `references` VARCHAR(512) NULL DEFAULT NULL AFTER `is_original`;

ALTER TABLE `charaka_202207271321`.`additives` 
ADD COLUMN `animal_origin` VARCHAR(200) NULL DEFAULT NULL AFTER `references`;

ALTER TABLE `charaka_202207271321`.`additives` 
DROP COLUMN `animal_origin`,
DROP COLUMN `references`;

ALTER TABLE `charaka_202207271321`.`additives_properties` 
ADD COLUMN `animal_references` VARCHAR(512) NULL DEFAULT NULL AFTER `updated_by`,
ADD COLUMN `ultra_references` VARCHAR(512) NULL DEFAULT NULL AFTER `animal_references`;


ALTER TABLE `charaka_202207271321`.`additive_uploaded_sheets` 
CHANGE COLUMN `default` `animal_ultra` TINYINT(1) NULL DEFAULT NULL;
