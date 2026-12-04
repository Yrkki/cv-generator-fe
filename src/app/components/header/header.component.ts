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
import { Component, Input, ElementRef, ViewChild, ChangeDetectorRef, DestroyRef, inject } from '@angular/core';

import { PortfolioService } from '../../services/portfolio/portfolio.service';
import { EntitiesService } from '../../services/entities/entities.service';
import { InputService } from '../../services/input/input.service';
import { UiService } from '../../services/ui/ui.service';
import { PersistenceService } from '../../services/persistence/persistence.service';

import { ToggleKind } from '../../enums/toggle-kind.enum';

import { HeaderTitleComponent } from '../header-title/header-title.component';
import { ToolbarComponent } from '../toolbar/toolbar.component';

/** Bootstrap Collapse interface */
interface BootstrapCollapse {
  /** getOrCreateInstance function */
  getOrCreateInstance(element: Element, config: { toggle: boolean }): BootstrapCollapseInstance;
}

/** Bootstrap Collapse Instance interface */
interface BootstrapCollapseInstance {
  /** toggle function */
  toggle(): void;
}

/** Bootstrap Global interface */
interface BootstrapGlobal {
  /** Collapse property */
  Collapse: BootstrapCollapse;
}

/**
 * Header component.
 */
@Component({
  standalone: false,
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  /** Refreshes the view when loaded data or a persisted setting changes. */
  private readonly changedSubscription = this.portfolioService.toolbarService.changeNotificationService
    .markForCheckOnChanged(inject(ChangeDetectorRef), inject(DestroyRef));
  /** Entities delegate. */
  public get entities() { return this.portfolioService.model.entities; }

  /** Decorations delegate. */
  public get decorations() { return this.portfolioService.toolbarService.decorations; }

  /** The component key */
  @Input() public key = 'Header';

  /** The heading level */
  @Input() public headingLevel = 1;

  /** Next sort synced index entity panel element. */
  @Input() public nextSortElement?: HTMLElement;

  /** Toggles */
  @Input() public toggles: ToggleKind[] = [];

  /** Edit mode only */
  @Input() public editModeOnly = false;

  /** Header clickable element. */
  @ViewChild('clickable') clickable?: ElementRef<HTMLDivElement>;

  /** The header title element. */
  @ViewChild('headerTitle') headerTitle!: HeaderTitleComponent;

  /** The toolbar element. */
  @ViewChild('toolbar') toolbar!: ToolbarComponent;

  /**
   * Constructs the Header component.
   * ~constructor
   *
   * @param portfolioService The portfolio service injected dependency.
   * @param entitiesService The entities service injected dependency.
   * @param inputService The input service injected dependency.
   * @param uiService The ui service injected dependency.
   * @param persistenceService The persistence service injected dependency.
   */
  constructor(
    public portfolioService: PortfolioService,
    public entitiesService: EntitiesService,
    private inputService: InputService,
    private uiService: UiService,
    private persistenceService: PersistenceService,
  ) { }

  /** Tab name delegate. */
  tabName(key: string): string {
    return this.uiService.tabName(key);
  }

  /** Save toggle delegate. */
  saveToggle(event: MouseEvent) {
    this.persistenceService.saveToggle(event);
  }

  /** Toggle section content while keeping nested controls independent from the header. */
  toggleSection(event: MouseEvent) {
    if (this.isInteractiveTarget(event.target)) {
      return;
    }

    const header = event.currentTarget as HTMLElement;
    const content = this.collapseContent();
    if (content.classList.contains('collapsing')) {
      return;
    }

    if (event.ctrlKey) {
      this.saveToggle(event);
    }

    const wasExpanded = content.classList.contains('show');
    this.bootstrapCollapse(content).toggle();

    const isExpanded = !wasExpanded;
    this.updateHeaderState(header, isExpanded);
    if (!event.ctrlKey) {
      this.saveToggle(event);
    }
  }

  private isInteractiveTarget(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest(
      'app-toolbar, app-sorter, app-classifier, app-toggle, app-multi-toggle, app-truncator, a, button, input, select, textarea'
    ) !== null;
  }

  private collapseContent(): HTMLElement {
    const contentId = this.entities[this.key]?.content;
    const content = contentId ? document.getElementById(contentId) : null;
    if (!content) {
      throw new Error(`Collapse content not found for header "${this.key}".`);
    }
    return content;
  }

  private bootstrapCollapse(content: Element): BootstrapCollapseInstance {
    const bootstrap = (window as Window & { bootstrap?: BootstrapGlobal }).bootstrap;
    if (!bootstrap) {
      throw new Error('Bootstrap JavaScript is not available.');
    }
    return bootstrap.Collapse.getOrCreateInstance(content, { toggle: false });
  }

  private updateHeaderState(header: HTMLElement, isExpanded: boolean) {
    header.classList.toggle('collapsed', !isExpanded);
    header.setAttribute('aria-expanded', String(isExpanded));
    header.title = this.uiService.uiText(isExpanded ? 'Collapse this heading' : 'Expand this heading');
  }

  /** Simulate keyboard clicks delegate. */
  keypress(event: KeyboardEvent) {
    this.inputService.keypress(event);
  }
}
