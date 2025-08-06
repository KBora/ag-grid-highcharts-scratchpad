import { Component } from '@angular/core';
import { CryptoService } from '../../services/crypto.service';
import { Subject, takeUntil } from 'rxjs';
import { CryptoBar, CryptoBarsParams } from '../../models/crypto-bar.interface';
import { JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridAngular } from 'ag-grid-angular';
import type { ColDef } from 'ag-grid-community';
import { ChartConstructorType, HighchartsChartComponent, providePartialHighcharts } from 'highcharts-angular';

@Component({
  selector: 'app-dashboard',
  imports: [
    FormsModule,
    AgGridAngular,
    HighchartsChartComponent,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  providers: [
      providePartialHighcharts({ 
      modules: () => {
        return [
          import('highcharts/esm/modules/stock'),
        ]
      }
    })
  ]
})
export class Dashboard {
constructor(private cryptoService: CryptoService) {}
  private destroy$ = new Subject<void>();

  // Grid 
  columnDefs: ColDef[] = [
    { 
      field: 't', 
      headerName: 'Time', 
      flex: 1,
      minWidth: 180,
      valueFormatter: params => new Date(params.value).toLocaleString(),
      headerClass: 'ag-header-left'
    },
    { 
      field: 'o', 
      headerName: 'Open', 
      flex: 1,
      minWidth: 120,
      type: 'numericColumn',
      valueFormatter: params => '$' + parseFloat(params.value).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}),
      headerClass: 'ag-header-left'
    },
    { 
      field: 'h', 
      headerName: 'High', 
      flex: 1,
      minWidth: 120,
      type: 'numericColumn',
      valueFormatter: params => '$' + parseFloat(params.value).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}),
      headerClass: 'ag-header-left'
    },
    { 
      field: 'l', 
      headerName: 'Low', 
      flex: 1,
      minWidth: 120,
      type: 'numericColumn',
      valueFormatter: params => '$' + parseFloat(params.value).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}),
      headerClass: 'ag-header-left'
    },
    { 
      field: 'c', 
      headerName: 'Close', 
      flex: 1,
      minWidth: 120,
      type: 'numericColumn',
      valueFormatter: params => '$' + parseFloat(params.value).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}),
      headerClass: 'ag-header-left'
    }
  ];

  defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true
  };

  // Chart
  // Highcharts: typeof Highcharts = Highcharts;
  // chartOptions: Highcharts.Options = {};
  chartConstructor: ChartConstructorType = 'chart';
  chartOptions: Highcharts.Options = {

  }
  // Data
  cryptoBars: CryptoBar[] = [];
  loading = false;
  error: string | null = null;

  // UI State
  currentView: 'table' | 'chart' = 'table';

  // Parameters
  selectedSymbol = 'BTC/USDT';
  selectedTimeframe = '1Hour';
  startDate = this.getTodayStart();
  endDate = this.getNow();

  ngOnInit() {
    this.cryptoService.cryptoBars$
      .pipe(takeUntil(this.destroy$))
      .subscribe(bars => {
        this.cryptoBars = bars;
        this.updateChart();
      });

    this.cryptoService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    this.cryptoService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => this.error = error);

    // Load initial data
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onParameterChange() {
    // Auto-load when parameters change
    this.loadData();
  }

  loadData() {
    const params: CryptoBarsParams = {
      symbols: this.selectedSymbol,
      timeframe: this.selectedTimeframe,
      start: new Date(this.startDate).toISOString(),
      end: new Date(this.endDate).toISOString(),
      limit: 1000,
      sort: 'asc'
    };

    this.cryptoService.getCryptoBars(params);
  }

  updateChart() {
    if (this.cryptoBars.length === 0) {
      this.chartOptions = {};
      return;
    }

    const ohlcData = this.cryptoBars.map(bar => [
      new Date(bar.t).getTime(),
      bar.o,
      bar.h,
      bar.l,
      bar.c
    ]);

    this.chartOptions = {
      rangeSelector: {
        selected: 1
      },
      title: {
        text: `${this.selectedSymbol} Price Chart`,
        style: {
          color: '#374151'
        }
      },
      chart: {
        backgroundColor: '#ffffff',
        style: {
          fontFamily: 'Inter, sans-serif'
        }
      },
      yAxis: {
        labels: {
          align: 'right',
          x: -3,
          style: {
            color: '#374151'
          }
        },
        title: {
          text: 'Price'
        },
        lineWidth: 2
      },
      tooltip: {
        split: true
      },
      series: [{
        type: 'candlestick',
        name: this.selectedSymbol,
        data: ohlcData,
        color: '#ef4444', // Down color (red)
        upColor: '#10b981', // Up color (emerald)
        lineColor: '#ef4444', // Down border color
        upLineColor: '#10b981' // Up border color
      }]
    };
    
  }

  private getTodayStart(): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.formatDateForInput(today);
  }

  private getNow(): string {
    return this.formatDateForInput(new Date());
  }

  private formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }
}
