import { Test, TestingModule } from '@nestjs/testing';
import { CoursService } from './cours.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('CoursService', () => {
  let service: CoursService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CoursService, PrismaService],
    }).compile();

    service = module.get<CoursService>(CoursService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
