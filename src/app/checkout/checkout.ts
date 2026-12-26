import { Component, inject } from '@angular/core';
import { CartItem, CartService } from '../service/cart-service';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {
  readonly cartService = inject(CartService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  allCartItems: CartItem[] = [];

  constructor() {
    this.cartService.items$.subscribe(items => (this.allCartItems = items));
  }

  get cartItems(): CartItem[] {
    return this.allCartItems.filter(item => item.is_select);
  }

  readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.maxLength(30)]],
    address: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
    region: ['', [Validators.required, Validators.maxLength(100)]],
    postalCode: ['', [Validators.required, Validators.maxLength(20)]],
  });
  submitting = false;
  errorMessage = '';

  get subtotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  get shipping(): number {
    if (this.subtotal === 0) return 0;
    return this.subtotal >= 100 ? 0 : 7.99;
  }

  get total(): number {
    return this.subtotal + this.shipping;
  }

  placeOrder(): void {
    this.errorMessage = '';
    if (this.cartItems.length === 0) {
      this.errorMessage = 'Select at least one item to place your order.';
      return;
    }

    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting) return;

    const value = this.form.getRawValue();
    this.submitting = true;
    this.http.post<{ order: { id: string } }>('http://localhost:5000/api/orders', {
      customer: { name: value.name, email: value.email, phone: value.phone },
      shippingAddress: {
        address: value.address,
        city: value.city,
        region: value.region,
        postalCode: value.postalCode,
      },
      items: this.cartItems.map(item => ({
        productId: item._id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
    }).subscribe({
      next: response => {
        this.cartService.completeOrder(this.cartItems);
        this.router.navigate(['/order-complete', response.order.id]);
      },
      error: error => {
        this.errorMessage = error?.error?.message || 'We could not place your order. Please try again.';
        this.submitting = false;
      },
    });
  }
}
