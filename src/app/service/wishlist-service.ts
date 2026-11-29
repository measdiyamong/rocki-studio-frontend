import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from './product-service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly productsSubject = new BehaviorSubject<Product[]>(this.readStoredProducts());
  readonly products$ = this.productsSubject.asObservable();

  isSaved(product: Product): boolean {
    const productId = product._id || product.id;
    return this.productsSubject.value.some(saved => (saved._id || saved.id) === productId);
  }

  toggle(product: Product): void {
    const productId = product._id || product.id;
    const current = this.productsSubject.value;
    const next = current.some(saved => (saved._id || saved.id) === productId)
      ? current.filter(saved => (saved._id || saved.id) !== productId)
      : [...current, product];
    this.productsSubject.next(next);
    localStorage.setItem('rockie_wishlist', JSON.stringify(next));
  }

  private readStoredProducts(): Product[] {
    try {
      const value = localStorage.getItem('rockie_wishlist');
      return value ? JSON.parse(value) as Product[] : [];
    } catch {
      return [];
    }
  }
}