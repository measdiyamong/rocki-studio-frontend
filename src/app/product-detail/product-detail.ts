import { Component } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail {
  product: Product | null = null;
  loading = false;
  error = '';
  selectedColor = 'Black';
  selectedSize = 'M';
  gallery: string[] = [];
  similarItems: Product[] = [];

  colorOptions = ['Black', 'Ivory', 'Stone', 'Sand'];
  sizeOptions = ['XS', 'S', 'M', 'L', 'XL'];

  constructor(
    public cartService: CartService,
    private route: ActivatedRoute,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    const productId = this.route.snapshot.queryParamMap.get('product_id');
    if (!productId) {
      this.error = 'Product not found.';
      return;
    }

    this.loading = true;
    this.productService.getProductById(productId).subscribe({
      next: (response) => {
        this.product = response;
        this.loading = false;
        if (!response) {
          this.error = 'Product not found.';
          return;
        }
        this.gallery = this.buildGallery(response);
      },
      error: () => {
        this.loading = false;
        this.error = 'Product not found.';
      }
    });

    this.productService.products$.subscribe((products) => {
      if (!this.product) {
        return;
      }
      this.similarItems = products
        .filter((item) => item._id !== this.product?._id && item.category === this.product?.category)
        .slice(0, 4);
      if (this.similarItems.length < 4) {
        this.similarItems = [
          ...this.similarItems,
          ...products.filter((item) => item._id !== this.product?._id).slice(0, 4 - this.similarItems.length)
        ];
      }
    });
  }

  buildGallery(product: Product): string[] {
    const base = product.image || '/Banner.png';
    return [
      base,
      base,
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80'
    ];
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
  }
}
