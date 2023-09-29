ALTER TABLE `charaka_202207271321`.`additives` 
ADD COLUMN `references` VARCHAR(512) NULL DEFAULT NULL AFTER `is_original`;

ALTER TABLE `charaka_202207271321`.`additives` 
ADD COLUMN `animal_origin` VARCHAR(200) NULL DEFAULT NULL AFTER `references`;