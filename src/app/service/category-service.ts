import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, finalize, Observable, of } from 'rxjs';

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  displayOrder: number;
}

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly apiUrl = 'http://localhost:5000/api/categories';
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  private readonly loadingSubject = new BehaviorSubject(true);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);

  readonly categories$: Observable<Category[]> = this.categoriesSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {
    this.refreshCategories();
  }

  refreshCategories(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Category[]>(this.apiUrl).pipe(
      catchError((error) => {
        console.error(error);
        this.errorSubject.next('We could not load categories.');
        return of([]);
      }),
      finalize(() => this.loadingSubject.next(false))
    ).subscribe((categories) => {
      this.categoriesSubject.next(categories);
    });
  }
}
