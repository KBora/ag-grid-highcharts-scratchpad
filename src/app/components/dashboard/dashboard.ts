import { Component } from '@angular/core';
import { CryptoService } from '../../services/crypto.service';
import { Subject, takeUntil } from 'rxjs';
import { CryptoBar, CryptoBarsParams } from '../../models/crypto-bar.interface';
import { JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  imports: [
    FormsModule,
    JsonPipe
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
constructor(private cryptoService: CryptoService) {}
  private destroy$ = new Subject<void>();

  // Chart
  // Highcharts: typeof Highcharts = Highcharts;
  // chartOptions: Highcharts.Options = {};

  // Data
  cryptoBars: CryptoBar[] = [];
  loading = false;
  error: string | null = null;

  // UI State
  currentView: 'table' | 'chart' = 'table';

  // Parameters
  selectedSymbol = 'BTC/USDT';
  selectedTimeframe = '5Min';
  startDate = this.getTodayStart();
  endDate = this.getNow();
  ngOnInit() {
    this.cryptoService.cryptoBars$
      .pipe(takeUntil(this.destroy$))
      .subscribe(bars => {
        this.cryptoBars = bars;
        // this.updateChart();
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
