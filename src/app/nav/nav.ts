import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../service/cart-service';
import { ProductService } from '../service/product-service';
import { AuthService } from '../service/auth-service';

interface NavMenuItem {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
}

interface NavMenuSection {
  label: string;
  items: NavMenuItem[];
}

@Component({
  selector: 'app-nav',
  imports: [RouterLink, AsyncPipe, FormsModule],
  templateUrl: './nav.html',
  styleUrl: './nav.css'
})
export class Nav {
  is_show = false;
  searchOpen = false;
  searchTerm = '';

  readonly categoryMenu: NavMenuItem[] = [
    { label: 'Hoodies', route: '/product-page', queryParams: { category: 'Hoodies' } },
    { label: 'T-Shirts', route: '/product-page', queryParams: { category: 'T-Shirts' } },
    { label: 'Jackets', route: '/product-page', queryParams: { category: 'Jackets' } },
    { label: 'Denim', route: '/product-page', queryParams: { category: 'Denim' } },
    { label: 'Trousers', route: '/product-page', queryParams: { category: 'Trousers' } },
    { label: 'Accessories', route: '/product-page', queryParams: { category: 'Accessories' } },
  ];

  readonly menuSections: NavMenuSection[] = [
    {
      label: 'Shop',
      items: [
        { label: 'New In', route: '/product-page', queryParams: { sort: 'newest' } },
        { label: 'Men', route: '/product-page', queryParams: { gender: 'men' } },
        { label: 'Women', route: '/product-page', queryParams: { gender: 'women' } },
        { label: 'All Products', route: '/product-page' },
      ],
    },
    {
      label: 'Collections',
      items: this.categoryMenu,
    },
  ];

  readonly helpMenu: NavMenuItem[] = [
    { label: 'About', route: '/about' },
    { label: 'Contact', route: '/contact' },
    { label: 'FAQ', route: '/faq' },
    { label: 'Returns', route: '/returns' },
  ];

  constructor(
    public cartService: CartService,
    public productService: ProductService,
    public authService: AuthService,
    private router: Router
  ) {}

  toggleMenu(): void {
    this.is_show = !this.is_show;
  }

  closeMenu(): void {
    this.is_show = false;
  }

  toggleSearch(): void {
    this.searchOpen = !this.searchOpen;
  }

  closeSearch(): void {
    this.searchOpen = false;
  }

  onSearchSubmit(): void {
    const term = this.searchTerm.trim();
    if (!term) return;
    this.closeSearch();
    this.router.navigate(['/product-page'], { queryParams: { search: term } });
  }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
  }
}
