ALTER TABLE `charaka_202207271321`.`plants_physicochemical_properties` 
ADD COLUMN `chelating_activity` INT NULL DEFAULT NULL AFTER `titrable_acidity`,
ADD COLUMN `swelling_capacity` INT NULL DEFAULT NULL AFTER `chelating_activity`;

ALTER TABLE `charaka_202207271321`.`plants_physicochemical_properties` 
CHANGE COLUMN `relative_sweetness` `relative_sweetness` INT NULL DEFAULT NULL ,
CHANGE COLUMN `glycemic_index` `glycemic_index` INT NULL DEFAULT NULL ,
CHANGE COLUMN `titrable_acidity` `titrable_acidity` INT NULL DEFAULT NULL ;
