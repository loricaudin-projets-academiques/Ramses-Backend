import { Test, TestingModule } from '@nestjs/testing';
import { ConsentLogService } from './consent-log.service';

describe('ConsentLogService', () => {
  let service: ConsentLogService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConsentLogService],
    }).compile();

    service = module.get<ConsentLogService>(ConsentLogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
