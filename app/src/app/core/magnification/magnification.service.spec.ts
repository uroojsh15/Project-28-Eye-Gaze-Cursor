import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { MagnificationService } from './magnification.service';

describe('MagnificationService', () => {
  let svc: MagnificationService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    svc = TestBed.inject(MagnificationService);
  });

  it('clamps zoom factor within ergonomic bounds and updates active group', () => {
    svc.setZoomFactor(5.0);
    expect(svc.zoomFactor()).toBe(2.6);

    svc.setZoomFactor(0.5);
    expect(svc.zoomFactor()).toBe(1.2);

    svc.openGroup('browser-tools');
    expect(svc.activeGroupId()).toBe('browser-tools');

    svc.toggleEnabled();
    expect(svc.isEnabled()).toBe(false);
    expect(svc.activeGroupId()).toBeNull();
  });
});
