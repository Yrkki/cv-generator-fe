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
import { Injectable } from '@angular/core';

import { ToggleKind } from '../../enums/toggle-kind.enum';
import { UiService } from '../ui/ui.service';

/**
 * UI display values shared by toggle-related services and components.
 */
@Injectable({
  providedIn: 'root'
})
export class UiDisplayValuesService {
  /** UI object used to build the cached display values. */
  private cachedUi?: object;

  /** Cached display values for the current UI object. */
  private cachedDisplayValues?: ReadonlyMap<ToggleKind, string>;

  /** Display values, refreshed when the loaded UI model is replaced. */
  public get displayValues(): ReadonlyMap<ToggleKind, string> {
    if (this.cachedUi !== this.uiService.ui || !this.cachedDisplayValues) {
      this.cachedUi = this.uiService.ui;
      this.cachedDisplayValues = this.createDisplayValues();
    }

    return this.cachedDisplayValues;
  }

  /**
   * Constructs the UI display values service.
   * ~constructor
   *
   * @param uiService The UI service injected dependency.
   */
  constructor(
    private readonly uiService: UiService,
  ) { }

  /**
   * Builds display values from the current UI data.
   *
   * @returns The display values keyed by toggle kind.
   */
  private createDisplayValues(): ReadonlyMap<ToggleKind, string> {
    return new Map([
      [ToggleKind.InstantSearch, this.uiService.uiText('instant search')],
      [ToggleKind.ContentColumns, this.uiService.uiText('content columns')],
      [ToggleKind.LayoutColumns, this.uiService.uiText('layout columns')],
      [ToggleKind.FocusThreshold, this.uiService.uiText('focus threshold')],
      [ToggleKind.TagCloudEmphasis, this.uiService.uiText('tag cloud emphasis')],
      [ToggleKind.Responsive, this.uiService.uiText('responsive')],
      [ToggleKind.Context, this.uiService.uiText('context')],
      [ToggleKind.Pagination, this.uiService.uiText('pagination')],
      [ToggleKind.Tinted, this.uiService.uiText('tinted')],
      [ToggleKind.Microprinted, this.uiService.uiText('microprinted')],
      [ToggleKind.Captions, this.uiService.uiText('captions')],
      [ToggleKind.Decorations, this.uiService.uiText('decorations')],
      [ToggleKind.SpacedOut, this.uiService.uiText('spaced out')],
      [ToggleKind.EditMode, this.uiService.uiText('edit mode')],
      [ToggleKind.ToolbarCollapsed, this.uiService.uiText('toolbar collapsed')],
    ]);
  }
}
