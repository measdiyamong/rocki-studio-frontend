import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { khCurrencyPipe } from '../pipe/currency-pipe';
import { Product } from '../service/product-service';
import { WishlistService } from '../service/wishlist-service';
import { colorHex } from '../shared/color';

export interface QuickAddPayload {
  product: Product;
  size?: string;
  color?: string;
}

@Component({
  selector: 'app-content',
  imports: [khCurrencyPipe, CurrencyPipe, RouterLink],
  templateUrl: './content.html',
  styleUrl: './content.css'
})
export class Content {
  constructor(public wishlistService: WishlistService) {}

  @Input() product: Product | null = null;
  @Output() OnAddToCart = new EventEmitter<QuickAddPayload>();

  /** Primary product image from the ordered API gallery, falling back to legacy image. */
  get primaryImageUrl(): string {
    if (!this.product) return '/Banner.png';
    const images = [...(this.product.images ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
    const primary = images.find((image) => image.isPrimary) ?? images[0];
    return primary?.imageUrl || this.product.image || '/Banner.png';
  }

  /** Alternate card image: second gallery image or legacy hoverImage. */
  get hoverImageUrl(): string {
    if (!this.product) return '';
    const images = [...(this.product.images ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
    const primaryUrl = this.primaryImageUrl;
    const alternate = images.find((image) => image.imageUrl !== primaryUrl)?.imageUrl;
    return alternate || this.product.hoverImage || '';
  }

  colorHex(name: string): string {
    return colorHex(name);
  }

  toggleWishlist(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    if (this.product) this.wishlistService.toggle(this.product);
  }

  quickAdd(size: string, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    if (!this.product) return;
    this.OnAddToCart.emit({
      product: this.product,
      size,
      color: this.product.colors?.[0],
    });
  }

  simpleAdd(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    if (!this.product) return;
    this.OnAddToCart.emit({
      product: this.product,
      color: this.product.colors?.[0],
    });
  }
}
