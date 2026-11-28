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
import { beforeEach, describe, expect, it } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { ToggleKind } from '../../enums/toggle-kind.enum';
import { Ui } from '../../classes/ui/ui';
import { EntitiesModel } from '../../model/entities/entities.model';
import { UiAdjusterService } from '../ui-adjuster/ui-adjuster.service';
import { UiDisplayValuesService } from './ui-display-values.service';

describe('UiDisplayValuesService', () => {
  let service: UiDisplayValuesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
    });
    service = TestBed.inject(UiDisplayValuesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide a display value for each toggle kind', () => {
    Object.values(ToggleKind)
      .filter((value) => !isNaN(Number(value)))
      .forEach((value) => {
        expect(service.displayValues.has(Number(value) as ToggleKind)).toBe(true);
      });
  });

  it('should refresh display values after the UI shim is applied to loaded UI data', () => {
    const initialDisplayValues = service.displayValues;
    expect(initialDisplayValues.get(ToggleKind.Context)).toBe('context switcher');
    expect(initialDisplayValues.get(ToggleKind.Responsive)).toBe('responsive');

    const loadedUi = Object.assign(new Ui(), { context: { text: 'context' } });
    TestBed.inject(UiAdjusterService).adjustUi(loadedUi);
    TestBed.inject(EntitiesModel).ui = loadedUi;

    expect(service.displayValues).not.toBe(initialDisplayValues);
    expect(service.displayValues.get(ToggleKind.Context)).toBe('context switcher');
    expect(service.displayValues.get(ToggleKind.Responsive)).toBe('responsive mode');
  });
});
