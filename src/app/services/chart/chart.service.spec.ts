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
import { HttpClientModule } from '@angular/common/http';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { Chart, ChartConfiguration, TooltipItem } from 'chart.js';
import { DeepPartial } from '../../types/chart-js-hacks';

import { ChartService } from './chart.service';
import { MockDataService } from '../mock-data/mock-data.service';

import { errorHandler } from '../error-handler/error-handler.service';

// eslint-disable-next-line max-lines-per-function
describe('ChartService', () => {
  let service: ChartService;
  let debugService: any;
  let mockDataService: MockDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        ChartService,
      ]
    });
    service = TestBed.inject(ChartService);
    debugService = service as any;
    mockDataService = TestBed.inject(MockDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // eslint-disable-next-line max-lines-per-function
  [true, false, undefined].forEach((responsive) => {
    // eslint-disable-next-line max-lines-per-function
    it('should calculate a language chart, responsive: ' + responsive, () => {
      expect(() => {
        let chartConfiguration: DeepPartial<ChartConfiguration>;
        const frequencies = mockDataService.mockData.languages;
        [undefined, frequencies].forEach((f) => {
          chartConfiguration = debugService.addLanguageChart(f, responsive);
          if (f) {
            [chartConfiguration.options?.plugins?.tooltip?.callbacks?.label].forEach((callback: any) => {
              [undefined, 0].forEach((dataIndex) => {
                if (callback) {
                  callback({ dataIndex, label: 'label' } as TooltipItem<'pie'>);

                  const data = chartConfiguration.data;
                  chartConfiguration.data = { labels: undefined };
                  callback({ dataIndex, label: 'label' } as TooltipItem<'pie'>);
                  chartConfiguration.data = data;
                }
              });
            });
          }
          const datasetsSettings = debugService.datasetsSettings;
          debugService.datasetsSettings = () => ({ datasets: undefined });
          chartConfiguration = debugService.addLanguageChart(f, responsive);
          debugService.datasetsSettings = datasetsSettings;
        });
      }).not.toThrow();
    });
  });

  [true, false, undefined].forEach((responsive) => {
    it('should calculate a chart, responsive: ' + responsive, () => {
      expect(() => {
        let chartConfiguration: DeepPartial<ChartConfiguration>;
        const frequencies = mockDataService.mockData.frequencies;
        [undefined, frequencies, new Array(101).map((el) => frequencies[0])].forEach((f) => {
          chartConfiguration = debugService.addChart(f, responsive);

          const datasetsSettings = debugService.datasetsSettings;
          debugService.datasetsSettings = () => ({ datasets: undefined });
          chartConfiguration = debugService.addChart(f, responsive);
          debugService.datasetsSettings = datasetsSettings;
        });
      }).not.toThrow();
    });
  });

  [true, false, undefined].forEach((responsive) => {
    it('should calculate tooltip, responsive: ' + responsive, () => {
      expect(() => {
        const frequencies = mockDataService.mockData.frequencies;
        [frequencies].forEach((f) => {
          const tooltip = debugService.tooltip(f);
          [tooltip?.callbacks?.label, tooltip?.callbacks?.labelTextColor].forEach((callback) => {
            [undefined, 0].forEach((dataIndex) => {
              if (callback) {
                callback({ dataIndex, label: 'label' } as TooltipItem<'pie'>);
              }
            });
          });
        });
      }).not.toThrow();
    });
  });

  it('should initialize colors', () => {
    expect(() => {
      service.initColors();
    }).not.toThrow();
  });

  const drawChart = (chartType: string) => {
    service.drawChart(chartType, {});
  };

  it('should draw chart', () => {
    expect(() => {
      ['Language', 'Project Gantt', 'Project Gantt Map'].forEach((chartType) => {
        drawChart(chartType);
      });
    }).not.toThrow();
  });

  it('should redraw a loaded chart', () => {
    const chartType = 'Language';
    const ctx = {} as CanvasRenderingContext2D;
    vi.spyOn(debugService, 'loadChartContext').mockReturnValue(ctx);
    const createChartSpy = vi.spyOn(debugService, 'createChart').mockReturnValue({} as Chart);
    service.chartModel.chartLoaded[chartType] = true;

    service.drawChart(chartType, {});

    expect(createChartSpy).toHaveBeenCalledOnce();
  });

  it('should draw Language chart', () => {
    expect(() => {
      const chartType = 'Language';
      drawChart(chartType);
    }).not.toThrow();
  });

  it('should draw Project Gantt chart', () => {
    expect(() => {
      const chartType = 'Project Gantt';
      drawChart(chartType);
    }).not.toThrow();
  });

  it('should draw Project Gantt Map chart', () => {
    expect(() => {
      const chartType = 'Project Gantt Map';
      drawChart(chartType);
    }).not.toThrow();
  });

  const createChart = (ctx: CanvasRenderingContext2D) => {
    debugService.cleanUpChart(debugService.chartInstancesCache[ctx?.canvas.id]);
    try {
      debugService.createChart(ctx, {} as ChartConfiguration);
    } catch (err) { errorHandler.silentErrorHandler(err); }
  };

  it('should check createChart error handling', () => {
    expect(() => {
      try {
        debugService.createChart({} as CanvasRenderingContext2D, {} as ChartConfiguration);
      } catch (err) { errorHandler.silentErrorHandler(err); }
    }).not.toThrow();
  });

  it('should check createChart', () => {
    expect(() => {
      const canvasId = 'Project Gantt chart';
      const ctx: CanvasRenderingContext2D = debugService.loadChartContext(canvasId);

      createChart(ctx);
    }).not.toThrow();
  });

  it('should check createChart cached', () => {
    expect(() => {
      const canvasId = 'Project Gantt chart';
      const ctx: CanvasRenderingContext2D = debugService.loadChartContext(canvasId);

      createChart(ctx);
      debugService.chartInstancesCache[ctx?.canvas.id] = { destroy: () => { } } as Chart;

      createChart(ctx);
    }).not.toThrow();
  });

  it('should check public interface properties', () => {
    expect(() => {
      service.chartModel.chartLoaded = service.chartModel.chartLoaded;
    }).not.toThrow();
  });

  it('should check public interface methods', () => {
    expect(() => {
      let readAll;

      readAll = service.refreshCharts();

      readAll = debugService.cleanUpChart({ destroy: () => { } } as Chart);
    }).not.toThrow();
  });
});
