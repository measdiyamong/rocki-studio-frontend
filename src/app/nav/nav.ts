import { Component } from '@angular/core';
import { CartService } from '../service/cart-service';
import { ProductService } from '../service/product-service';
import { RouterLink } from '@angular/router';

interface NavMenuItem {
  label: string;
  route: string;
  category?: string;
}

interface NavMenuSection {
  label: string;
  items: NavMenuItem[];
}

@Component({
  selector: 'app-nav',
  imports: [RouterLink],
  templateUrl: './nav.html',
  styleUrl: './nav.css'
})
export class Nav {
  is_show = false;

  menuSections: NavMenuSection[] = [
    {
      label: 'Shop',
      items: [
        { label: 'All products', route: '/product-page', category: 'all' },
        { label: 'Hoodies', route: '/product-page', category: 'hoodies' },
        { label: 'Jackets', route: '/product-page', category: 'jackets' },
        { label: 'Denim', route: '/product-page', category: 'denim' },
        { label: 'Accessories', route: '/product-page', category: 'accessories' },
        { label: 'T-Shirts', route: '/product-page', category: 't-shirts' },
        { label: 'Trousers', route: '/product-page', category: 'trousers' }
      ]
    },
    {
      label: 'Collections',
      items: [
        { label: 'New arrivals', route: '/product-page' },
        { label: 'Everyday layers', route: '/product-page', category: 'hoodies' },
        { label: 'Statement outerwear', route: '/product-page', category: 'jackets' },
        { label: 'Core essentials', route: '/product-page', category: 'accessories' }
      ]
    }
  ];

  constructor(public cartService: CartService, public productService: ProductService) {}

  toggleMenu(): void {
    this.is_show = !this.is_show;
  }

  closeMenu(): void {
    this.is_show = false;
  }
}
