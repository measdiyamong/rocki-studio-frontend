import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { CartService } from '../service/cart-service';

@Component({
  selector: 'app-cart-drawer',
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.css'
})
export class CartDrawer {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  goCheckout(event: Event): void {
    event.preventDefault();
    this.cartService.closeDrawer();
    this.router.navigate(['/checkout']);
  }
}
