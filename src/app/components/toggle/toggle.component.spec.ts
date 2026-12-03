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
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

import { ToggleComponent } from './toggle.component';

import { FormsModule } from '@angular/forms';

import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AppModule } from '../../app.module';

import { ToggleKind } from '../../enums/toggle-kind.enum';
import { ChangeNotificationService } from '../../services/change-notification/change-notification.service';

// eslint-disable-next-line max-lines-per-function
describe('ToggleComponent', () => {
  let component: ToggleComponent;
  let fixture: ComponentFixture<ToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AppModule,
        FormsModule
      ],
      providers: [
        provideHttpClientTesting()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check lifecycle hooks', () => {
    expect(() => {
      TestingCommon.checkLifecycleHooks(component);
    }).not.toThrow();
  });

  it('should simulate mouse click', () => {
    expect(() => {
      TestingCommon.shouldSimulateMouseClick([component.clickableToggle, component.inputToggle]);
    }).not.toThrow();
  });

  it('should simulate mouse click using keyboard', () => {
    expect(() => {
      TestingCommon.shouldSimulateMouseClickUsingKeyboard([component.clickableToggle, component.inputToggle]);
    }).not.toThrow();
  });

  it('should check multiModel', () => {
    expect(() => {
      let readAll;

      [false, true].forEach((model) => {
        component.model = model;

        [ToggleKind.ContentColumns, ToggleKind.LayoutColumns].forEach((toggleKind) => {
          component.toggleKind = toggleKind;

          [component.context, component].forEach((comp) => {
            const getItem = component.persistenceService.getItem;

            if (comp?.model) { comp.model = comp.model; } else { readAll = comp?.model; }
            component.persistenceService.getItem = (_key: string) => null;
            if (comp?.model) { comp.model = comp.model; } else { readAll = comp?.model; }

            component.persistenceService.getItem = getItem;
          });
        });
      });
    }).not.toThrow();
  });

  it('should check public interface properties', () => {
    expect(() => {
      let readAll;
      readAll = component.toggleService.toggleKindValues;
      readAll = component.visibility;
      // readAll = component.ToggleKind;
      readAll = component.glyph;

      readAll = component.toggleKind;
      readAll = component.entityKey;
      readAll = component.context;

      readAll = component.toggleService.captions;
      readAll = component.toggleService.decorations;

      component.context = component.context;

      readAll = component.toggleService;
      readAll = component.inputService;
      readAll = component.persistenceService;
      readAll = component.uiService;
    }).not.toThrow();
  });

  it('should check public interface context dependent properties', () => {
    expect(() => {
      let readAll;
      [component.context, component].forEach((_) => {
        readAll = _?.position;
        readAll = _?.value;
        readAll = _?.displayValue;
        if (_?.model) { _.model = _.model; } else { readAll = _?.model; }
        readAll = _?.propertyName;
        readAll = _?.sliderClass;
      });
      readAll = component.context?.subject;
    }).not.toThrow();
  });

  it('should check public interface toggleKind dependent properties', () => {
    expect(() => {
      let readAll;
      component.toggleService.toggleKindValues.forEach((toggleKind) => {
        component.toggleKind = toggleKind;

        readAll = fixture.debugElement.componentInstance.isSharedPropertyName;
        readAll = component.propertyName;
        readAll = fixture.debugElement.componentInstance.multiModel;
      });
    }).not.toThrow();
  });

  it('should check public interface events', () => {
    expect(() => {
      component.modelChanged.emit({ sourceEntityKey: 'Language', value: true });
    }).not.toThrow();
  });

  it('should persist the tag cloud emphasis under its long key', () => {
    component.toggleKind = ToggleKind.TagCloudEmphasis;
    component.entityKey = 'Curriculum Vitae';
    expect(component.propertyName).toBe('Curriculum Vitae tag cloud emphasis');
  });

  it('should render a persisted plain checkbox with the Bootstrap 5 checkbox class', async () => {
    component.toggleKind = ToggleKind.Pagination;
    component.entityKey = 'Version';
    component.persistenceService.setItem('decorations', 'false');
    component.persistenceService.setItem(component.propertyName, 'true');
    expect(component.model).toBe(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.classList.contains('form-check-input')).toBe(true);
    expect(input.classList.contains('form-control')).toBe(false);
    expect(input.checked).toBe(true);
  });

  it('should emit settings changed after persisting the model and before model changed', () => {
    const order: string[] = [];
    const settingsChanged = vi.fn(() => order.push('settingsChanged$'));
    const subscription = TestBed.inject(ChangeNotificationService).settingsChanged$.subscribe(settingsChanged);
    const modelChangedSubscription = component.modelChanged.subscribe(() => order.push('modelChanged'));
    component.model = true;
    subscription.unsubscribe();
    modelChangedSubscription.unsubscribe();
    expect(settingsChanged).toHaveBeenCalledTimes(1);
    expect(component.model).toBe(true);
    expect(order).toEqual(['settingsChanged$', 'modelChanged']);
  });
  it('should emit settings changed when the decorations and the captions toggles write the setting', () => {
    const settingsChanged = vi.fn();
    const subscription = TestBed.inject(ChangeNotificationService).settingsChanged$.subscribe(settingsChanged);
    [ToggleKind.Decorations, ToggleKind.Captions].forEach((toggleKind) => {
      component.toggleKind = toggleKind;
      component.model = true;
    });
    subscription.unsubscribe();
    expect(settingsChanged).toHaveBeenCalledTimes(2);
    expect(component.toggleService.decorations).toBe(true);
    expect(component.toggleService.captions).toBe(true);
  });
});
