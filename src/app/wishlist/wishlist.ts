import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { Content } from '../content/content';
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
  constructor(public wishlistService: WishlistService, private cartService: CartService) {}

  addToCart(product: Parameters<CartService['addToCart']>[0]): void {
    this.cartService.addToCart(product);
  }
}
