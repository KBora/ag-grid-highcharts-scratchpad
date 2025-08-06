import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, finalize, of } from 'rxjs';
import { CryptoBar, CryptoBarsResponse, CryptoBarsParams } from '../models/crypto-bar.interface';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private readonly baseUrl = 'https://data.alpaca.markets/v1beta3/crypto/us/bars';

  private cryptoBarsSubject = new BehaviorSubject<CryptoBar[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public cryptoBars$ = this.cryptoBarsSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  getCryptoBars(params: CryptoBarsParams): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let httpParams = new HttpParams()
      .set('symbols', params.symbols)
      .set('timeframe', params.timeframe)
      .set('limit', params.limit?.toString() || '1000')
      .set('sort', params.sort || 'asc');

    if (params.start) {
      httpParams = httpParams.set('start', params.start);
    }

    if (params.end) {
      httpParams = httpParams.set('end', params.end);
    }

    this.http.get<CryptoBarsResponse>(this.baseUrl, { 
      params: httpParams,
      headers: {
        'accept': 'application/json'
      }
    })
    .pipe(
      catchError(error => {
        console.error('Error fetching crypto bars:', error);
        this.errorSubject.next('Failed to fetch crypto data. Please try again.');
        return of({ bars: {}, next_page_token: null });
      }),
      finalize(() => this.loadingSubject.next(false))
    )
    .subscribe((response: CryptoBarsResponse) => {
      const symbol = params.symbols;
      const bars = response.bars[symbol] || [];
      this.cryptoBarsSubject.next(bars);
    });
  }
}