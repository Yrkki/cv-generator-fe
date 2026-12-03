// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2018 Georgi Marinov
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//
// eslint-disable-next-line no-redeclare
/*global globalThis*/
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

import { AppService } from './app.service';

import { AppModule } from '../../app.module';

// eslint-disable-next-line max-lines-per-function
describe('AppService', () => {
  let service: AppService;
  let debugService: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        AppModule,
        HttpClientModule,
      ],
      providers: [AppService]
    }).compileComponents();
    service = TestBed.inject(AppService);
    debugService = service as any;
    debugService.uiService.windowReload = TestingCommon.mockWindowReload;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should check for updates', () => {
    expect(() => {
      [true, false].forEach((confirmed) => {
        globalThis.confirm = () => confirmed;

        const versionReadyEvent = {
          type: 'VERSION_READY',
          currentVersion: { hash: '1', appData: void 0, },
          latestVersion: { hash: '2', appData: void 0, },
        };

        [true, false].forEach((_) => {
          debugService.swUpdate = { isEnabled: _, versionUpdates: of(versionReadyEvent) } as SwUpdate;
          service.tryCheckForUpdates();
        });
        debugService.checkForUpdates();

        debugService.onCheckForUpdates(versionReadyEvent);
      });
    }).not.toThrow();
  });

  it('should check lifecycle hooks', () => {
    const beforePrintHandler = vi.fn();
    const afterPrintHandler = vi.fn();
    const previousMatchMedia = globalThis.matchMedia;
    let mediaChangeHandler: ((event: MediaQueryListEvent) => void) | undefined;

    (globalThis as any).matchMedia = vi.fn(() => ({
      addEventListener: (_type: string, handler: (event: MediaQueryListEvent) => void) => {
        mediaChangeHandler = handler;
      }
    }));

    try {
      service.detectMedia(beforePrintHandler, afterPrintHandler);
      expect(mediaChangeHandler).toBeTypeOf('function');

      if (!mediaChangeHandler) {
        throw new Error('Print media change handler was not registered');
      }

      mediaChangeHandler({ matches: true } as MediaQueryListEvent);
      expect(beforePrintHandler).toHaveBeenCalledOnce();
      expect(afterPrintHandler).not.toHaveBeenCalled();

      mediaChangeHandler({ matches: false } as MediaQueryListEvent);
      expect(afterPrintHandler).toHaveBeenCalledOnce();
    } finally {
      globalThis.matchMedia = previousMatchMedia;
    }

    expect(service).toBeTruthy();
  });

  it('should check subscribeUiInvalidated method with false', () => {
    expect(() => {
      let readAll;
      readAll = service.subscribeUiInvalidated(() => { });
      debugService.uiService.uiInvalidated$.emit(false);
      readAll = service.unsubscribeUiInvalidated();
    }).not.toThrow();
  });

  it('should check subscribeUiInvalidated method with true', () => {
    expect(() => {
      let readAll;
      readAll = service.subscribeUiInvalidated(() => { });
      debugService.uiService.uiInvalidated$.emit(true);
      readAll = service.unsubscribeUiInvalidated();
    }).not.toThrow();
  });

  it('should unsubscribe its own subscription and keep the shared uiInvalidated emitter open', () => {
    const callback = vi.fn();
    service.subscribeUiInvalidated(callback);
    service.unsubscribeUiInvalidated();
    expect(debugService.uiService.uiInvalidated$.closed).toBe(false);
    expect(() => debugService.uiService.uiInvalidated$.emit(true)).not.toThrow();
    expect(callback).not.toHaveBeenCalled();
  });
  it('should check subscribeUiInvalidated method when uiInvalidated is false', () => {
    expect(() => {
      let readAll;
      readAll = service.subscribeUiInvalidated(() => { });
      debugService.uiService.uiInvalidated$ = false;
      readAll = service.unsubscribeUiInvalidated();
    }).not.toThrow();
  });

  it('should check public interface properties', () => {
    expect(() => {
      const readAll = debugService.swUpdate;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      const readAll = debugService.windowReload();
    }).not.toThrow();
  });
});
