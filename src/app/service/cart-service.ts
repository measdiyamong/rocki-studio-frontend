import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from './product-service';

export interface CartItem {
  _id: string;
  id?: string;
  title: string;
  price: number;
  image?: string;
  category?: string;
  quantity: number;
  is_select: boolean;
  size?: string;
  color?: string;
  key?: string;
}

export interface AddToCartOptions {
  size?: string;
  color?: string;
  quantity?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly storageKey = 'cart_item';
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.readItems());
  private readonly drawerOpenSubject = new BehaviorSubject<boolean>(false);

  readonly items$ = this.itemsSubject.asObservable();
  readonly drawerOpen$ = this.drawerOpenSubject.asObservable();

  private readItems(): CartItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey) ?? '[]';
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item: CartItem) => ({
        ...item,
        quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
        is_select: item.is_select !== false,
        key: this.keyOf(item),
      }));
    } catch {
      return [];
    }
  }

  private keyOf(item: { _id?: string; id?: string; size?: string; color?: string }): string {
    return `${item._id || item.id || ''}|${item.size || ''}|${item.color || ''}`;
  }

  private persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.itemsSubject.value));
  }

  addToCart(product: Product, options: AddToCartOptions = {}): void {
    const quantity = Math.max(1, Math.min(20, Math.round(options.quantity ?? 1)));
    const productId = String(product._id || product.id || '');
    const candidate: CartItem = {
      _id: productId,
      id: productId,
      title: product.title,
      price: Number(product.price),
      image: product.image,
      category: product.category,
      size: options.size || undefined,
      color: options.color || undefined,
      quantity,
      is_select: true,
    };
    candidate.key = this.keyOf(candidate);

    const items = [...this.itemsSubject.value];
    const index = items.findIndex(item => (item.key || this.keyOf(item)) === candidate.key);
    if (index > -1) {
      const existing = { ...items[index] };
      existing.quantity = Math.min(20, existing.quantity + quantity);
      existing.is_select = true;
      items[index] = existing;
    } else {
      items.push(candidate);
    }

    this.itemsSubject.next(items);
    this.persist();
  }

  increaseQuantity(item: CartItem): void {
    this.updateQuantity(item, (item.quantity || 1) + 1);
  }

  decreaseQuantity(item: CartItem): void {
    if ((item.quantity || 1) <= 1) return;
    this.updateQuantity(item, (item.quantity || 1) - 1);
  }

  updateQuantity(item: CartItem, quantity: number): void {
    const nextQuantity = Math.max(1, Math.min(20, Math.round(quantity)));
    const itemKey = item.key || this.keyOf(item);
    const items = this.itemsSubject.value.map(entry =>
      (entry.key || this.keyOf(entry)) === itemKey ? { ...entry, quantity: nextQuantity } : entry
    );
    this.itemsSubject.next(items);
    this.persist();
  }

  removeItem(item: CartItem): void {
    if (!globalThis.confirm(`Remove ${item.title} from your bag?`)) return;
    const itemKey = item.key || this.keyOf(item);
    const items = this.itemsSubject.value.filter(entry => (entry.key || this.keyOf(entry)) !== itemKey);
    this.itemsSubject.next(items);
    this.persist();
  }

  selectCartItem(item: CartItem): void {
    const itemKey = item.key || this.keyOf(item);
    const items = this.itemsSubject.value.map(entry =>
      (entry.key || this.keyOf(entry)) === itemKey ? { ...entry, is_select: !entry.is_select } : entry
    );
    this.itemsSubject.next(items);
    this.persist();
  }

  getCartTotal(): number {
    return this.itemsSubject.value
      .filter(item => item.is_select)
      .reduce((total, item) => total + item.price * item.quantity, 0);
  }

  getCartItem(): CartItem[] {
    return this.itemsSubject.value;
  }

  completeOrder(items: CartItem[]): void {
    const completedKeys = new Set(items.map(item => item.key || this.keyOf(item)));
    const remaining = this.itemsSubject.value.filter(item => !completedKeys.has(item.key || this.keyOf(item)));
    this.itemsSubject.next(remaining);
    this.persist();
  }

  openDrawer(): void {
    this.drawerOpenSubject.next(true);
  }

  closeDrawer(): void {
    this.drawerOpenSubject.next(false);
  }

  toggleDrawer(): void {
    this.drawerOpenSubject.next(!this.drawerOpenSubject.value);
  }
}
