import { Component } from '@angular/core';
import { Content, QuickAddPayload } from '../content/content';
import { AsyncPipe } from '@angular/common';
import { CartService } from '../service/cart-service';
import { ProductService } from '../service/product-service';
import { Category, CategoryService } from '../service/category-service';
import { BannerService } from '../service/banner-service';
import { RouterLink } from '@angular/router';

/** Text content overlaid on the three editorial banners at the bottom of the page. */
export interface AboutBannerCopy {
  id: string;
  eyebrow: string;
  heading: string;
  cta: string;
  link: string;
  queryParams?: Record<string, string>;
}

@Component({
  selector: 'app-home',
  imports: [Content, AsyncPipe, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  protected readonly title = 'ClotheShop';

  /**
   * Copy for the three-row editorial banner stack. The images come from
   * GET /api/banners and are matched to these entries in display order.
   */
  readonly aboutBanners: AboutBannerCopy[] = [
    {
      id: '01',
      eyebrow: 'ABOUT ROCKIE',
      heading: 'Designed around real life.',
      cta: 'Read our story',
      link: '/about',
    },
    {
      id: '02',
      eyebrow: 'EVERYDAY ESSENTIALS',
      heading: 'Made for the way you live.',
      cta: 'Shop everyday essentials',
      link: '/product-page',
      queryParams: { gender: 'men' },
    },
    {
      id: '03',
      eyebrow: 'TIMELESS STYLE',
      heading: 'Everyday confidence.',
      cta: 'Explore menswear',
      link: '/product-page',
      queryParams: { gender: 'men' },
    },
  ];

  constructor(
    public cartService: CartService,
    public productService: ProductService,
    public categoryService: CategoryService,
    public bannerService: BannerService
  ) {}

  addToCart(payload: QuickAddPayload): void {
    this.cartService.addToCart(payload.product, { size: payload.size, color: payload.color });
  }

  categoryQueryParams(category: Category): Record<string, string> {
    const slug = (category.slug || '').toLowerCase();
    if (slug === 'men' || slug === 'women') {
      return { gender: slug };
    }
    return { category: category.name };
  }
}
