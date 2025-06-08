-- CreateEnum
CREATE TYPE "ExtensionRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "GradeSubmissionExtensionRequest" (
    "id" SERIAL NOT NULL,
    "teacherId" TEXT NOT NULL,
    "groupId" INTEGER NOT NULL,
    "currentDeadline" TIMESTAMP(3) NOT NULL,
    "requestedDeadline" TIMESTAMP(3) NOT NULL,
    "comment" TEXT NOT NULL,
    "status" "ExtensionRequestStatus" NOT NULL DEFAULT 'PENDING',
    "adminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GradeSubmissionExtensionRequest_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "GradeSubmissionExtensionRequest" ADD CONSTRAINT "GradeSubmissionExtensionRequest_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradeSubmissionExtensionRequest" ADD CONSTRAINT "GradeSubmissionExtensionRequest_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradeSubmissionExtensionRequest" ADD CONSTRAINT "GradeSubmissionExtensionRequest_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
