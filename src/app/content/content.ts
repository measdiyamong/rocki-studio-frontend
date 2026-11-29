import { Component, Input, Output,EventEmitter } from '@angular/core';
import { khCurrencyPipe } from '../pipe/currency-pipe';
import { RouterLink } from '@angular/router';
import { Product } from '../service/product-service';
import { WishlistService } from '../service/wishlist-service';


@Component({
  selector: 'app-content',
  imports: [khCurrencyPipe, RouterLink],
  templateUrl: './content.html',
  styleUrl: './content.css'
})
export class Content {
  constructor(public wishlistService: WishlistService) {}

  @Input() product: Product | null = null;
  @Output() OnAddToCart = new EventEmitter<Product>();


  addToCart(product: Product) {
    this.OnAddToCart.emit(product);
  }

  toggleWishlist(product: Product): void {
    this.wishlistService.toggle(product);
  }
  
}
