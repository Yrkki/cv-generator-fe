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
/* eslint-disable max-statements */
/* eslint-disable max-lines */
import { beforeEach, describe, expect, it } from 'vitest';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TestingCommon } from '../../classes/testing-common/testing-common.spec';

import { SearchComponent } from './search.component';
import { ToggleKind } from '../../enums/toggle-kind.enum';
import { PersistenceService } from '../../services/persistence/persistence.service';

import { AppModule } from '../../app.module';

import { FormsModule } from '@angular/forms';
import { APP_BASE_HREF } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

// eslint-disable-next-line max-lines-per-function
describe('SearchComponent', () => {
  let component: SearchComponent;
  let debugComponent: any;
  let fixture: ComponentFixture<SearchComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        AppModule,
        HttpClientModule,
        FormsModule
      ],
      providers: [
        SearchComponent,
        { provide: APP_BASE_HREF, useValue: '/' }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    debugComponent = fixture.debugElement.componentInstance;
    debugComponent.uiService.windowReload = TestingCommon.mockWindowReload;
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps search actions with the input and separates the right-aligned main toolbar', () => {
    const searchInputRow = fixture.nativeElement.querySelector('.search-input-row');
    const searchActions = fixture.nativeElement.querySelector('.search-actions');
    const searchToolbar = fixture.nativeElement.querySelector('.search-toolbar');

    expect(searchInputRow.contains(searchActions)).toBe(true);
    expect(searchActions.querySelectorAll('button')).toHaveLength(3);
    expect(searchToolbar.querySelector('app-toolbar')).toBeTruthy();
    expect(searchInputRow.contains(searchToolbar)).toBe(false);
  });

  it('should check lifecycle hooks', () => {
    expect(() => {
      TestingCommon.checkLifecycleHooks(component);
    }).not.toThrow();
  });

  it('should search for data', () => {
    expect(() => {
      component.SearchToken = 'kon or bul';
    }).not.toThrow();
  });

  it('should clear search', () => {
    expect(() => {
      component.clearSearch();
    }).not.toThrow();
  });

  it('should handle field change', () => {
    expect(() => {
      [true, false].forEach((_) => {
        component.InstantSearch = _;
        component.onFieldChange('test query');
      });
    }).not.toThrow();
  });

  it('should follow the shared instant search setting without its own toggle being clicked', async () => {
    // another toolbar's toggle switched instant search on: only the shared setting changes here
    TestBed.inject(PersistenceService).setItem('instant search', 'true');
    component.onFieldChange('instant query');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(component.SearchToken).toBe('instant query');
    component.InstantSearch = false;
  });

  it('should start all over', () => {
    expect(() => {
      component.startAllOver();
    }).not.toThrow();
  });

  it('should subscribe to instant search', () => {
    expect(() => {
      debugComponent.instantSearchSubscribe();
    }).not.toThrow();
  });

  it('should check debounced subscription', () => {
    expect(() => {
      debugComponent.instantSearchSubscriptionDebounced(of('kon'));
    }).not.toThrow();
  });

  it('should unsubscribe from instant search', () => {
    expect(() => {
      debugComponent.instantSearchUnsubscribe();
    }).not.toThrow();
  });

  it('should do search', () => {
    expect(() => {
      component.search();
    }).not.toThrow();
  });

  it('should test instant search subscription', () => {
    expect(() => {
      debugComponent.searchFieldEntryDebounceTime = 1;
      debugComponent.instantSearchUnsubscribe();
      debugComponent.instantSearchSubscribe();
      debugComponent.searchTokenChanged$.next('emitted');
      debugComponent.instantSearchUnsubscribe();
    }).not.toThrow();
  });

  it('should use instant search', () => {
    expect(() => {
      component.InstantSearch = component.InstantSearch;
    }).not.toThrow();
  });

  it('should accept Enter key', () => {
    expect(() => {
      component.InstantSearch = false;
      const searchTextElement = component.searchTextElement;
      if (searchTextElement) {
        searchTextElement.nativeElement.value = 'kon';
        const event = new KeyboardEvent('keydown', {
          code: 'Enter'
        });
        searchTextElement.nativeElement.dispatchEvent(event);
      }
    }).not.toThrow();
  });

  it('should accept Shift-Delete keys', () => {
    expect(() => {
      component.InstantSearch = false;
      const searchTextElement = component.searchTextElement;
      if (searchTextElement) {
        searchTextElement.nativeElement.value = 'kon';
        const event = new KeyboardEvent('keydown', {
          code: 'Delete',
          shiftKey: true
        });
        searchTextElement.nativeElement.dispatchEvent(event);
      }
    }).not.toThrow();
  });

  it('should accept Ctrl-Delete keys', () => {
    expect(() => {
      component.InstantSearch = false;
      const searchTextElement = component.searchTextElement;
      if (searchTextElement) {
        searchTextElement.nativeElement.value = 'kon';
        const event = new KeyboardEvent('keydown', {
          code: 'Delete',
          ctrlKey: true
        });
        searchTextElement.nativeElement.dispatchEvent(event);
      }
    }).not.toThrow();
  });

  it('should process keydown', () => {
    expect(() => {
      ['Enter', 'Delete'].forEach((key) => {
        [true, false].forEach((shiftKey) => {
          [true, false].forEach((ctrlKey) => {
            component.keydown(new KeyboardEvent('keydown', { key, shiftKey, ctrlKey }));
          });
        });
      });

      component.keydown(new KeyboardEvent('keydown', { key: 'Enter' }));
      component.keydown(new KeyboardEvent('keydown', { key: 'Delete', ctrlKey: true }));
      component.searchHistoryService.newSearchTokenSuggestion = component.SearchToken + 'X';
      component.keydown(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true }));
    }).not.toThrow();
  });

  it('should process keydown enter', () => {
    expect(() => {
      ['Enter', 'Delete'].forEach((key) => {
        [true, false].forEach((shiftKey) => {
          [true, false].forEach((ctrlKey) => {
            debugComponent.processKeydownEnter(new KeyboardEvent('keydown', { key, shiftKey, ctrlKey }));
          });
        });
      });
    }).not.toThrow();
  });

  it('should process keydown delete', () => {
    expect(() => {
      ['Enter', 'Delete'].forEach((key) => {
        [true, false].forEach((shiftKey) => {
          [true, false].forEach((ctrlKey) => {
            debugComponent.processKeydownDelete(new KeyboardEvent('keydown', { key, shiftKey, ctrlKey }));
          });
        });
      });
    }).not.toThrow();
  });

  it('should test more complex search logic', () => {
    expect(() => {
      component.InstantSearch = false;
      const searchTextElement = component.searchTextElement;
      if (searchTextElement) {
        searchTextElement.nativeElement.value = 'norway -desktop or austria';
        searchTextElement.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

        searchTextElement.nativeElement.value = '-desktop norway or austria';
        searchTextElement.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

        searchTextElement.nativeElement.value = ' ';
        searchTextElement.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      }
    }).not.toThrow();
  });

  it('should label elements', () => {
    expect(() => {
      component.label('element');
    }).not.toThrow();
  });

  it('should simulate mouse click', () => {
    expect(() => {
      // tslint:disable-next-line: no-non-null-assertion
      const instantSearchToggle = component.toolbar.toggleComponents.find((_) => _.toggleKind === ToggleKind.InstantSearch)!;
      TestingCommon.shouldSimulateMouseClick([
        component.clickableSearch,
        component.clickableClearSearch,
        component.clickableStartAllOver,
        instantSearchToggle.clickableToggle,
        instantSearchToggle.inputToggle
      ]);
    }).not.toThrow();
  });

  it('should simulate mouse click using keyboard', () => {
    expect(() => {
      // tslint:disable-next-line: no-non-null-assertion
      const instantSearchToggle = component.toolbar.toggleComponents.find((_) => _.toggleKind === ToggleKind.InstantSearch)!;
      TestingCommon.shouldSimulateMouseClickUsingKeyboard([
        component.clickableSearch,
        component.clickableClearSearch,
        component.clickableStartAllOver,
        instantSearchToggle.clickableToggle,
        instantSearchToggle.inputToggle
      ]);
    }).not.toThrow();
  });

  it('should check keypress event handler', () => {
    expect(() => {
      const readAll = component.keypress(new KeyboardEvent('keypress', { key: 'Enter' }));
    }).not.toThrow();
  });

  it('should check public interface properties', () => {
    expect(() => {
      let readAll;
      readAll = component.ToggleKind;
      readAll = component.toolbar;

      readAll = component.decorations;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      const instantSearch = component.InstantSearch;
      component.InstantSearch = instantSearch;
    }).not.toThrow();
  });
});
