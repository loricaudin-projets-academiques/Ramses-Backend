import { Test, TestingModule } from '@nestjs/testing';
import { ConsentLogController } from './consent-log.controller';

describe('ConsentLogController', () => {
  let controller: ConsentLogController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConsentLogController],
    }).compile();

    controller = module.get<ConsentLogController>(ConsentLogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
