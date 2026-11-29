import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  constructor() {
    let cart = localStorage.getItem('cart_item') ?? '[]';
        this.cart_item = JSON.parse(cart);
   }
  private cart_item: any[] = [];

  addToCart(product: any): void {
    const productId = product._id || product.id;
    let dpl_index = this.cart_item.findIndex(x => (x._id || x.id) === productId);
    if (dpl_index > -1) {
      this.cart_item[dpl_index].quantity += 1;
      this.cart_item[dpl_index].is_select = true;
    } else {
      this.cart_item.push({ ...product, quantity: 1, is_select: true });
    }
    localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
  }
  
    increaseQuantity(item: any) {
    let index = this.cart_item.findIndex(X => (X._id || X.id) === (item._id || item.id));
    if (index !== -1) {
      if (!this.cart_item[index].quantity) {
        this.cart_item[index].quantity = 1;
      }
      this.cart_item[index].quantity++;
      localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
    }
  }

  decreaseQuantity(item: any) {
    let index = this.cart_item.findIndex(x => (x._id || x.id) === (item._id || item.id));
    if (index !== -1 && this.cart_item[index].quantity > 1) {
      this.cart_item[index].quantity--;
      localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
    }
  }

  removeItem(item:any) {
    if (!globalThis.confirm(`Remove ${item.title} from your cart?`)) return;
    const index = this.cart_item.findIndex(x => (x._id || x.id) === (item._id || item.id));
    if (index !== -1) {
      this.cart_item.splice(index, 1);
      localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
    }
  }

  getCartTotal () {
    let total = 0;
    this.cart_item.forEach(x => {
      if (x.is_select) {
        total += x.price * x.quantity;

      }
    });
    return total;
  }

  selectCartItem(item: any) {
    let index = this.cart_item.findIndex(X => (X._id || X.id) === (item._id || item.id));
    this.cart_item[index].is_select = !this.cart_item[index].is_select;
    localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
    
  }

  getCartItem () {
    return this.cart_item;
  }

  completeOrder(productIds: string[]): void {
    const completedIds = new Set(productIds);
    this.cart_item = this.cart_item.filter(item => !completedIds.has(item._id || item.id));
    localStorage.setItem('cart_item', JSON.stringify(this.cart_item));
  }
}
