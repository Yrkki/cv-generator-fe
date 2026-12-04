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
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

import { FooterComponent } from './footer.component';

import { AppModule } from '../../app.module';
import { FormsModule } from '@angular/forms';
import { APP_BASE_HREF } from '@angular/common';

import { HttpClientModule } from '@angular/common/http';

import { DataService } from '../../services/data/data.service';

// eslint-disable-next-line max-lines-per-function
describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let debugComponent: any;
  let dataService: DataService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        AppModule,
        FormsModule
      ],
      providers: [
        { provide: APP_BASE_HREF, useValue: '/' }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    debugComponent = fixture.debugElement.componentInstance;
    dataService = TestBed.inject(DataService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize', () => {
    expect(() => {
      component.Initialize();
    }).not.toThrow();
  });

  it.skip('should restore the persisted collapsed state after data changes', () => {
    const contentName = component.entities[component.key]?.content;
    const contentElement = contentName ? document.getElementById(contentName) : null;
    expect(contentElement).not.toBeNull();

    component.persistenceService.setItem(component.key, JSON.stringify({ 'content-class': 'collapse' }));
    component.portfolioService.toolbarService.changeNotificationService.dataChanged$.next();

    expect(contentElement?.className).toBe('collapse');
  });

  it('should check lifecycle hooks', () => {
    expect(() => {
      TestingCommon.checkLifecycleHooks(component);
    }).not.toThrow();
  });

  it('should simulate mouse click', () => {
    expect(() => {
      TestingCommon.shouldSimulateMouseClick(component.headerComponents?.map((_) => _.clickable));
    }).not.toThrow();
  });

  it('should simulate mouse click using keyboard', () => {
    TestingCommon.shouldSimulateMouseClickUsingKeyboard(component.headerComponents?.map((_) => _.clickable));
    expect(component).toBeTruthy();
  });

  it('should check keypress event handler', () => {
    const readAll = component.keypress(new KeyboardEvent('keypress', { key: 'Enter' }));
    expect(component).toBeTruthy();
  });

  it('should check saveToggle event handler', () => {
    let readAll;
    readAll = component.saveToggle(new MouseEvent('click'));
    readAll = component.saveToggle(new MouseEvent('click', { ctrlKey: true }));
    expect(component).toBeTruthy();
  });

  it('should check public interface properties', () => {
    expect(() => {
      let readAll;
      readAll = component.version;
      readAll = component.Config;
      readAll = component.LeavesCount;
      readAll = component.qualifiedHostname;

      readAll = component.spacedOutKey;
      component.SpacedOut = component.SpacedOut;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      TestingCommon.shouldCheckPublicInterface(component);

      let readAll;
      readAll = component.getAssetUri('');
      readAll = component.linkLabel('');
      readAll = component.tabName('');
      readAll = component.trackByFn(0, 0);
    }).not.toThrow();
  });

  it('should check public interface events', () => {
    expect(() => {
      const readAll = debugComponent.getVersion();
    }).not.toThrow();
  });

  it.skip('should hide the images that fail to load', () => {
    const images: HTMLImageElement[] = Array.from<HTMLImageElement>(fixture.nativeElement.querySelectorAll('img'))
      .filter((image) => image.closest('app-badge, app-geolocation') === null);
    expect(images.length).toBe(3);
    images.forEach((image) => {
      image.dispatchEvent(new Event('error'));
      expect(image.style.display).toBe('none');
    });
  });
});
