import { Test, TestingModule } from '@nestjs/testing';
import { SecondRoleService } from './second-role.service';

describe('SecondRoleService', () => {
  let service: SecondRoleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SecondRoleService],
    }).compile();

    service = module.get<SecondRoleService>(SecondRoleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
