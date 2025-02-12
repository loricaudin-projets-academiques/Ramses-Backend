/*
  Warnings:

  - You are about to drop the column `coursId` on the `Affectation` table. All the data in the column will be lost.
  - You are about to drop the column `heures` on the `Affectation` table. All the data in the column will be lost.
  - You are about to drop the `Cours` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Horaire` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[ressourceId,enseignantId]` on the table `Affectation` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[annee,formation,semestre]` on the table `Maquette` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ressourceId` to the `Affectation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Affectation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Competence` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Disponibilite` table without a default value. This is not possible if the table is not empty.
  - Added the required column `semestre` to the `Maquette` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Maquette` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Affectation` DROP FOREIGN KEY `Affectation_coursId_fkey`;

-- DropForeignKey
ALTER TABLE `Cours` DROP FOREIGN KEY `Cours_maquetteId_fkey`;

-- DropForeignKey
ALTER TABLE `Horaire` DROP FOREIGN KEY `Horaire_coursId_fkey`;

-- DropForeignKey
ALTER TABLE `Horaire` DROP FOREIGN KEY `Horaire_enseignantId_fkey`;

-- AlterTable
ALTER TABLE `Affectation` DROP COLUMN `coursId`,
    DROP COLUMN `heures`,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `heuresCM` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `heuresTD` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `heuresTP` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `ressourceId` INTEGER NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `Competence` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `Disponibilite` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `Maquette` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `semestre` INTEGER NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `annee` VARCHAR(191) NOT NULL;

-- DropTable
DROP TABLE `Cours`;

-- DropTable
DROP TABLE `Horaire`;

-- CreateTable
CREATE TABLE `Ressource` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `heuresCM` INTEGER NOT NULL,
    `heuresTD` INTEGER NOT NULL,
    `heuresTP` INTEGER NOT NULL,
    `maquetteId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Ressource_code_maquetteId_key`(`code`, `maquetteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Planification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ressourceId` INTEGER NOT NULL,
    `semaine` INTEGER NOT NULL,
    `nbHeuresCM` INTEGER NOT NULL DEFAULT 0,
    `nbHeuresTD` INTEGER NOT NULL DEFAULT 0,
    `nbHeuresTP` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Planification_ressourceId_semaine_key`(`ressourceId`, `semaine`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Affectation_ressourceId_enseignantId_key` ON `Affectation`(`ressourceId`, `enseignantId`);

-- CreateIndex
CREATE UNIQUE INDEX `Maquette_annee_formation_semestre_key` ON `Maquette`(`annee`, `formation`, `semestre`);

-- AddForeignKey
ALTER TABLE `Ressource` ADD CONSTRAINT `Ressource_maquetteId_fkey` FOREIGN KEY (`maquetteId`) REFERENCES `Maquette`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Affectation` ADD CONSTRAINT `Affectation_ressourceId_fkey` FOREIGN KEY (`ressourceId`) REFERENCES `Ressource`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Planification` ADD CONSTRAINT `Planification_ressourceId_fkey` FOREIGN KEY (`ressourceId`) REFERENCES `Ressource`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
