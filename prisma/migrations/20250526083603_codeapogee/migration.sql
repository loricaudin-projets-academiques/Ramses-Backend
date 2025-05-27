/*
  Warnings:

  - A unique constraint covering the columns `[codeApogee]` on the table `ResourceApogee` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ResourceApogee_codeApogee_key" ON "ResourceApogee"("codeApogee");
