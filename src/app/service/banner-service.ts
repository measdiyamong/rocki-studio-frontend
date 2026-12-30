import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, finalize, Observable, of } from 'rxjs';

export interface HomepageBanner {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  displayOrder: number;
}

@Injectable({
  providedIn: 'root',
})
export class BannerService {
  private readonly apiUrl = 'http://localhost:5000/api/banners';
  private bannersSubject = new BehaviorSubject<HomepageBanner[]>([]);
  private readonly loadingSubject = new BehaviorSubject(true);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);

  readonly banners$: Observable<HomepageBanner[]> = this.bannersSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {
    this.refreshBanners();
  }

  refreshBanners(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<HomepageBanner[]>(this.apiUrl).pipe(
      catchError((error) => {
        console.error(error);
        this.errorSubject.next('We could not load the featured collections.');
        return of([]);
      }),
      finalize(() => this.loadingSubject.next(false))
    ).subscribe((banners) => {
      this.bannersSubject.next(banners);
    });
  }
}
