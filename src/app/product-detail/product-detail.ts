import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';
import { WishlistService } from '../service/wishlist-service';
import { Content, QuickAddPayload } from '../content/content';
import { khCurrencyPipe } from '../pipe/currency-pipe';
import { colorHex } from '../shared/color';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, CurrencyPipe, Content, khCurrencyPipe],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail {
  product: Product | null = null;
  loading = false;
  error = '';
  similarItems: Product[] = [];

  selectedImage = 0;
  selectedColor = '';
  selectedSize = '';
  quantity = 1;
  variantError = '';
  sizeGuideOpen = false;

  readonly openPanels = new Set<string>();
  readonly wishlistService = inject(WishlistService);
  private readonly route = inject(ActivatedRoute);
  readonly productService = inject(ProductService);
  readonly cartService = inject(CartService);

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const productId = params.get('product_id');
      this.resetState();
      if (!productId) {
        this.error = 'Product not found.';
        return;
      }
      this.loadProduct(productId);
    });
  }

  private resetState(): void {
    this.product = null;
    this.error = '';
    this.variantError = '';
    this.selectedImage = 0;
    this.selectedColor = '';
    this.selectedSize = '';
    this.quantity = 1;
    this.gallery = [];
    this.similarItems = [];
    this.sizeGuideOpen = false;
    this.openPanels.clear();
  }

  private loadProduct(productId: string): void {
    this.loading = true;
    this.productService.getProductById(productId).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
        if (!product) {
          this.error = 'Product not found.';
          return;
        }
        this.gallery = this.buildGallery(product);
        this.selectedColor = product.colors?.[0] ?? '';
        this.selectedSize = product.sizes?.[0] ?? '';
      },
      error: () => {
        this.loading = false;
        this.error = 'Product not found.';
      }
    });

    this.productService.products$.subscribe((products) => {
      if (!this.product) return;
      this.similarItems = products
        .filter((item) => item._id !== this.product?._id && item.category === this.product?.category)
        .slice(0, 4);
      if (this.similarItems.length < 4) {
        this.similarItems = [
          ...this.similarItems,
          ...products
            .filter((item) => item._id !== this.product?._id && !this.similarItems.includes(item))
            .slice(0, 4 - this.similarItems.length),
        ];
      }
    });
  }

  gallery: string[] = [];

  buildGallery(product: Product): string[] {
    // Prefer the API gallery rendered in displayOrder (front, flat-lay, walking, back, details).
    const fromApi = [...(product.images ?? [])]
      .sort((a, b) => a.displayOrder - b.displayOrder || Number(b.isPrimary) - Number(a.isPrimary))
      .map((image) => image.imageUrl)
      .filter(Boolean);
    if (fromApi.length) return fromApi;

    // Fallback for products without uploaded images.
    const base = product.image || '/Banner.png';
    const shots = [base];
    if (product.hoverImage && product.hoverImage !== base) shots.push(product.hoverImage);
    return shots;
  }

  colorHex(name: string): string {
    return colorHex(name);
  }

  selectImage(index: number): void {
    this.selectedImage = index;
  }

  increaseQuantity(): void {
    this.quantity = Math.min(20, this.quantity + 1);
  }

  decreaseQuantity(): void {
    this.quantity = Math.max(1, this.quantity - 1);
  }

  togglePanel(key: string): void {
    if (this.openPanels.has(key)) {
      this.openPanels.delete(key);
    } else {
      this.openPanels.add(key);
    }
  }

  isPanelOpen(key: string): boolean {
    return this.openPanels.has(key);
  }

  addToBag(): void {
    if (!this.product) return;
    if ((this.product.sizes?.length ?? 0) > 0 && !this.selectedSize) {
      this.variantError = 'Please select a size first.';
      return;
    }
    this.variantError = '';
    this.cartService.addToCart(this.product, {
      size: this.selectedSize || undefined,
      color: this.selectedColor || undefined,
      quantity: this.quantity,
    });
    this.cartService.openDrawer();
  }

  addToCartFromCard(payload: QuickAddPayload): void {
    this.cartService.addToCart(payload.product, { size: payload.size, color: payload.color });
  }
}
