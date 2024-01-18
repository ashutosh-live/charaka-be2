ALTER TABLE `charaka_202207271321`.`plants_physicochemical_properties` 
ADD COLUMN `chelating_activity` INT NULL DEFAULT NULL AFTER `titrable_acidity`,
ADD COLUMN `swelling_capacity` INT NULL DEFAULT NULL AFTER `chelating_activity`;