import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, finalize, map, Observable, of } from 'rxjs';

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  isPrimary: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  price: number;
  description?: string;
  category?: string;
  image?: string;
  hoverImage?: string;
  sizes?: string[];
  colors?: string[];
  gender?: string;
  popularity?: number;
  material?: string;
  care?: string;
  images?: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
  quantity?: number;
  is_select?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly apiUrl = 'http://localhost:5000/api/products';
  private productsSubject = new BehaviorSubject<Product[]>([]);
  private readonly loadingSubject = new BehaviorSubject(true);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  readonly products$ = this.productsSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  readonly featuredProducts$ = this.products$.pipe(
    map((products) => products.slice(0, 4))
  );

  /** Newest additions first (falls back to the most recently created product id). */
  readonly newArrivals$ = this.products$.pipe(
    map((products) =>
      [...products]
        .sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (timeB !== timeA) return timeB - timeA;
          return Number(b.id ?? b._id) - Number(a.id ?? a._id);
        })
        .slice(0, 4)
    )
  );

  /** Most popular pieces first. */
  readonly bestSellers$ = this.products$.pipe(
    map((products) =>
      [...products]
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0) || Number(a.id ?? a._id) - Number(b.id ?? b._id))
        .slice(0, 4)
    )
  );

  constructor(private http: HttpClient) {
    this.refreshProducts();
  }

  refreshProducts(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    this.http.get<Product[]>(this.apiUrl).pipe(
      catchError((error) => {
        console.error(error);
        this.errorSubject.next('We could not load products. Check that the shop server is running, then try again.');
        return of([]);
      }),
      finalize(() => this.loadingSubject.next(false))
    ).subscribe((products) => {
      this.productsSubject.next(products);
    });
  }

  getProduct(): Product[] {
    return this.productsSubject.value.slice(0, 4);
  }

  getProducts(): Observable<Product[]> {
    return this.products$;
  }

  getProductById(id: string): Observable<Product | null> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error(error);
        return of(null);
      })
    );
  }
}
