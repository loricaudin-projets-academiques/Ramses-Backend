/*
  Warnings:

  - You are about to drop the `Enseignant` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `Affectation` DROP FOREIGN KEY `Affectation_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `Competence` DROP FOREIGN KEY `Competence_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `Disponibilite` DROP FOREIGN KEY `Disponibilite_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `Horaire` DROP FOREIGN KEY `Horaire_enseignantId_fkey`;

-- DropTable
DROP TABLE `Enseignant`;

-- AddForeignKey
ALTER TABLE `Affectation` ADD CONSTRAINT `Affectation_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Horaire` ADD CONSTRAINT `Horaire_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Competence` ADD CONSTRAINT `Competence_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Disponibilite` ADD CONSTRAINT `Disponibilite_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
