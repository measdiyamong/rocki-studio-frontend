import { Component } from '@angular/core';
import { Content, QuickAddPayload } from '../content/content';
import { AsyncPipe } from '@angular/common';
import { CartService } from '../service/cart-service';
import { ProductService } from '../service/product-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [Content, AsyncPipe, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  protected readonly title = 'ClotheShop';

  constructor(public cartService: CartService, public productService: ProductService) {}

  addToCart(payload: QuickAddPayload): void {
    this.cartService.addToCart(payload.product, { size: payload.size, color: payload.color });
  }
}
