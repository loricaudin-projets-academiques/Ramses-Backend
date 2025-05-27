-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('refused', 'validated', 'pending');

-- AlterTable
ALTER TABLE "Schedule" ADD COLUMN     "isActual" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Ticket" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "old_lesson_id" INTEGER NOT NULL,
    "new_lesson_id" INTEGER,
    "user_id" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'pending',
    "description" TEXT NOT NULL DEFAULT '',
    "created_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by_user_id" TEXT NOT NULL,
    "updated_by_user_id" TEXT,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Logiciel" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "version" TEXT,
    "editeur" TEXT,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "url" TEXT,
    "prerequis" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Logiciel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogicielRessource" (
    "id" SERIAL NOT NULL,
    "logicielId" INTEGER NOT NULL,
    "ressourceId" INTEGER NOT NULL,
    "obligatoire" BOOLEAN NOT NULL DEFAULT false,
    "version_minimale" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LogicielRessource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Logiciel_nom_version_key" ON "Logiciel"("nom", "version");

-- CreateIndex
CREATE UNIQUE INDEX "LogicielRessource_logicielId_ressourceId_key" ON "LogicielRessource"("logicielId", "ressourceId");

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_old_lesson_id_fkey" FOREIGN KEY ("old_lesson_id") REFERENCES "Schedule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_new_lesson_id_fkey" FOREIGN KEY ("new_lesson_id") REFERENCES "Schedule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_updated_by_user_id_fkey" FOREIGN KEY ("updated_by_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogicielRessource" ADD CONSTRAINT "LogicielRessource_logicielId_fkey" FOREIGN KEY ("logicielId") REFERENCES "Logiciel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogicielRessource" ADD CONSTRAINT "LogicielRessource_ressourceId_fkey" FOREIGN KEY ("ressourceId") REFERENCES "Ressource"("id") ON DELETE CASCADE ON UPDATE CASCADE;
