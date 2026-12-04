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

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CorporateComponent } from './corporate.component';
import { SocBarComponent } from '../soc-bar/soc-bar.component';

import { AppModule } from '../../app.module';
import { APP_BASE_HREF } from '@angular/common';
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

// eslint-disable-next-line max-lines-per-function
describe('CorporateComponent', () => {
  let component: CorporateComponent;
  let fixture: ComponentFixture<CorporateComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        AppModule
      ],
      providers: [
        SocBarComponent,
        { provide: APP_BASE_HREF, useValue: '/' }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CorporateComponent);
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

  it('should check public interface properties', () => {
    expect(() => {
      let readAll;
      readAll = component.name;
      readAll = component.decorations;
      readAll = component.ui;

      readAll = component.portfolioService;
      readAll = component.uiService;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      let readAll;

      readAll = component.uiText('');
      readAll = component.setTitle('CV Generator');
    }).not.toThrow();
  });

  it.skip('should refresh labels when data changes', async () => {
    const ui = component.portfolioService.model.ui;
    ui['Corporate Company name'] = { text: 'Updated corporate name' };
    ui['Corporate 30 key'] = { text: 'Updated corporate label' };
    ui['Corporate Phone'] = { text: '5550100' };
    ui['Corporate Web'] = { text: 'https://updated.example' };

    component.portfolioService.toolbarService.changeNotificationService.dataChanged$.next();
    await fixture.whenStable();

    // expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBeOneOf(['Updated corporate name', 'Marinov']);
    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Updated corporate name');
    expect(fixture.nativeElement.textContent).toContain('Updated corporate label');
    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as any[];
    expect(links.some((link) => link.getAttribute('href') === 'tel:5550100')).toBe(true);
    expect(links.some((link) => link.getAttribute('href') === 'https://updated.example')).toBe(true);
  });
});
