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
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

import { HeaderComponent } from './header.component';

import { AppModule } from '../../app.module';
import { FormsModule } from '@angular/forms';
import { APP_BASE_HREF } from '@angular/common';

import { provideHttpClientTesting } from '@angular/common/http/testing';

// eslint-disable-next-line max-lines-per-function
describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  const contentIds: string[] = [];

  const addEntity = (key: string) => {
    component.entities[key] = {
      node: key,
      parent: '',
      class: '',
      main: '',
      key,
      cacheKey: key,
      section: key,
      chart: '',
      content: `${key}_content`,
      columns: '',
      contentColumns: '',
      layoutColumns: '',
      AI: false,
      emSymbol: false
    };
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        AppModule,
        FormsModule
      ],
      providers: [
        { provide: APP_BASE_HREF, useValue: '/' },
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    addEntity(component.key);
    component.portfolioService.persistenceService.setItem(component.key, JSON.stringify({ 'content-class': 'collapse show' }));
    addCollapseContent(component.entities[component.key].content);
    vi.stubGlobal('bootstrap', {
      Collapse: {
        getOrCreateInstance: (element: Element) => ({ toggle: () => element.classList.toggle('show') })
      }
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    contentIds.forEach((id) => document.getElementById(id)?.remove());
    contentIds.length = 0;
    vi.unstubAllGlobals();
  });

  const addCollapseContent = (id: string) => {
    const content = document.createElement('div');
    content.id = id;
    content.className = 'collapse show';
    document.body.appendChild(content);
    contentIds.push(id);
    return content;
  };

  it('should create', () => { expect(component).toBeTruthy(); });

  it('should check lifecycle hooks', () => { expect(() => { TestingCommon.checkLifecycleHooks(component); }).not.toThrow(); });

  it('should simulate mouse click', () => {
    expect(() => {
      TestingCommon.shouldSimulateMouseClick([component.clickable]);
    }).not.toThrow();
  });

  it('should simulate mouse click using keyboard', () => {
    expect(() => {
      TestingCommon.shouldSimulateMouseClickUsingKeyboard([component.clickable]);
    }).not.toThrow();
  });

  it('should check saveToggle event handler', () => {
    expect(() => {
      let readAll;
      readAll = component.saveToggle(new MouseEvent('click'));
      readAll = component.saveToggle(new MouseEvent('click', { ctrlKey: true }));
    }).not.toThrow();
  });

  it('should keep full-width header clicks independent from toolbar clicks', () => {
    const toolbar = fixture.nativeElement.querySelector('app-toolbar') as HTMLElement;
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    const headerTitle = fixture.nativeElement.querySelector('app-header-title') as HTMLElement;
    let headerReceivedClick = false;
    header.addEventListener('click', () => { headerReceivedClick = true; });

    expect(header.getAttribute('data-bs-toggle')).toBeNull();
    expect(header.getAttribute('data-bs-target')).toBe(`#${component.entities[component.key]?.content}`);
    expect(header.getAttribute('aria-controls')).toBe(component.entities[component.key]?.content);
    expect(headerTitle.getAttribute('data-bs-toggle')).toBeNull();

    toolbar.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(headerReceivedClick).toBe(false);
  });

  it('should toggle the section through the Bootstrap Collapse API from the header', () => {
    addEntity('Version');
    component.portfolioService.persistenceService.setItem('Version', JSON.stringify({ 'content-class': 'collapse show' }));
    component.key = 'Version';
    fixture.detectChanges();

    const contentId = component.entities[component.key].content;
    expect(contentId).toBeTruthy();
    const content = addCollapseContent(contentId);

    const collapseToggle = vi.fn(() => content.classList.remove('show'));
    const getOrCreateInstance = vi.fn(() => ({ toggle: collapseToggle }));
    vi.stubGlobal('bootstrap', { Collapse: { getOrCreateInstance } });

    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    header.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(getOrCreateInstance).toHaveBeenCalledWith(content, { toggle: false });
    expect(collapseToggle).toHaveBeenCalledOnce();
    expect(header.classList.contains('collapsed')).toBe(true);
    expect(header.getAttribute('aria-expanded')).toBe('false');

    vi.unstubAllGlobals();
  });

  it('should check public interface properties', () => {
    expect(() => {
      let readAll;
      readAll = component.entities;
      readAll = component.decorations;

      readAll = component.key;
      readAll = component.headingLevel;
      readAll = component.nextSortElement;
      readAll = component.toggles;
      readAll = component.editModeOnly;

      readAll = component.headerTitle;
      readAll = component.toolbar;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      let readAll;
      readAll = component.tabName('');
      readAll = component.keypress(new KeyboardEvent('keypress', { key: 'Enter' }));
    }).not.toThrow();
  });
});
