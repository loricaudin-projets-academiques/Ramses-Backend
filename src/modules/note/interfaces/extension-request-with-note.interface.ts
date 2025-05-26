import { GradeSubmissionExtensionRequest, Note } from '@prisma/client';

export interface ExtensionRequestWithNote extends GradeSubmissionExtensionRequest {
  note?: Note & { subject?: any };
}