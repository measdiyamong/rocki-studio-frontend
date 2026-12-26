import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { Content, QuickAddPayload } from '../content/content';
import { CartService } from '../service/cart-service';
import { WishlistService } from '../service/wishlist-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  imports: [AsyncPipe, Content, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css'
})
export class Wishlist {
  constructor(
    public wishlistService: WishlistService,
    private cartService: CartService
  ) {}

  addToCart(payload: QuickAddPayload): void {
    this.cartService.addToCart(payload.product, { size: payload.size, color: payload.color });
  }
}
