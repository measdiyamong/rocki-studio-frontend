import { CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { CartService } from '../service/cart-service';
import { RouterLink,  } from '@angular/router'; 

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  constructor(public cartService: CartService) {
    
  }
  is_show: boolean = false;
    toggleMenu():void {
      this.is_show = !this.is_show;
    }
}
 
