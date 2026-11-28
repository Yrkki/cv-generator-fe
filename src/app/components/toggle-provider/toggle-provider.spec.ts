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
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AppModule } from '../../app.module';
import { ChangeNotificationService } from '../../services/change-notification/change-notification.service';
import { MultiToggleComponent } from '../multi-toggle/multi-toggle.component';

describe('ToggleProvider', () => {
  let component: MultiToggleComponent;
  let fixture: ComponentFixture<MultiToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [provideHttpClientTesting()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should default slider classes when no context is provided', () => {
    expect(component.context).toBeUndefined();
    expect(component.sliderClass).toBe('slider');
    expect(component.radiosliderClass).toBe('radioslider');
  });

  it('should use slider classes provided by its context', () => {
    component.context = {
      sliderClass: 'slider-viridian',
      radiosliderClass: 'radioslider-cyan',
    };

    expect(component.sliderClass).toBe('slider-viridian');
    expect(component.radiosliderClass).toBe('radioslider-cyan');
  });

  it('should convert text to a glyph caption', () => {
    expect(component.glyphOf('Responsive Mode')).toBe('RM');
  });

  it('should use its entity key as the default tooltip scope', () => {
    const tooltipOf = vi.spyOn(component.uiService, 'tooltipOf').mockReturnValue('Pipeline Spaced Out');
    component.entityKey = 'Pipeline';

    expect(component.tooltipOf('spaced out')).toBe('Pipeline Spaced Out');
    expect(tooltipOf).toHaveBeenCalledWith('spaced out', 'Pipeline');
  });

  it('should pass an explicit tooltip scope through to UiService', () => {
    const tooltipOf = vi.spyOn(component.uiService, 'tooltipOf').mockReturnValue('Spaced Out');

    expect(component.tooltipOf('spaced out', '')).toBe('Spaced Out');
    expect(tooltipOf).toHaveBeenCalledWith('spaced out', '');
  });

  it('should subscribe to change notifications for zoneless refresh', () => {
    const changeNotificationService = TestBed.inject(ChangeNotificationService);
    const markForCheckOnChanged = vi.spyOn(changeNotificationService, 'markForCheckOnChanged');
    fixture.destroy();
    fixture = TestBed.createComponent(MultiToggleComponent);

    expect(markForCheckOnChanged).toHaveBeenCalledOnce();
  });
});
