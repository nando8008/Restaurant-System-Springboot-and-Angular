import { TestBed } from '@angular/core/testing';

import { AlltimeService } from './alltime.service';

describe('AlltimeService', () => {
  let service: AlltimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlltimeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
