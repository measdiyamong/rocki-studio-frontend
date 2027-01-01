import { Component, DestroyRef, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';
import { WishlistService } from '../service/wishlist-service';
import { khCurrencyPipe } from '../pipe/currency-pipe';
import { colorHex } from '../shared/color';

interface RecommendedProduct {
  product: Product;
  primaryImage: string;
  hoverImage: string;
}

interface ScoredProduct {
  product: Product;
  score: number;
  sameCategory: boolean;
}

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, CurrencyPipe, khCurrencyPipe],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail {
  product: Product | null = null;
  loading = false;
  error = '';

  selectedImage = 0;
  selectedColor = '';
  selectedSize = '';
  quantity = 1;
  variantError = '';
  sizeGuideOpen = false;

  /** Ranked "You may also like" products with their resolved gallery images. */
  recommendations: RecommendedProduct[] = [];
  recCanPrev = false;
  recCanNext = false;

  private recViewportEl?: HTMLDivElement;
  private recResizeObserver?: ResizeObserver;

  /** Track the carousel viewport as soon as Angular renders (or removes) it. */
  @ViewChild('recViewport')
  set recViewport(ref: ElementRef<HTMLDivElement> | undefined) {
    this.recResizeObserver?.disconnect();
    this.recResizeObserver = undefined;
    this.recViewportEl = ref?.nativeElement;
    if (this.recViewportEl && typeof ResizeObserver !== 'undefined') {
      this.recResizeObserver = new ResizeObserver(() => this.updateCarouselState());
      this.recResizeObserver.observe(this.recViewportEl);
      if (this.recViewportEl.firstElementChild) {
        this.recResizeObserver.observe(this.recViewportEl.firstElementChild);
      }
    }
    // ViewChild setters run during change detection, so measure on the next frame.
    requestAnimationFrame(() => this.updateCarouselState());
  }

  readonly openPanels = new Set<string>();
  readonly wishlistService = inject(WishlistService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly productService = inject(ProductService);
  readonly cartService = inject(CartService);

  private allProducts: Product[] = [];

  /** Garment types used to match similar product types across the catalogue. */
  private static readonly GARMENT_TYPES: string[][] = [
    ['overcoat', 'coat'],
    ['jacket'],
    ['blazer', 'suit'],
    ['overshirt'],
    ['t-shirt', 'tee'],
    ['shirt', 'blouse'],
    ['polo'],
    ['sweater', 'knit', 'cardigan'],
    ['dress'],
    ['skirt'],
    ['trouser', 'pants'],
    ['hoodie', 'sweatshirt'],
  ];

  /** Broader garment families so related pieces (coat / jacket / blazer) rank together. */
  private static readonly GARMENT_FAMILIES: Record<string, string> = {
    overcoat: 'outerwear',
    jacket: 'outerwear',
    blazer: 'outerwear',
    overshirt: 'outerwear',
    't-shirt': 'tops',
    shirt: 'tops',
    polo: 'tops',
    sweater: 'tops',
    hoodie: 'tops',
    dress: 'dresses',
    skirt: 'skirts',
    trouser: 'bottoms',
  };

  /** Descriptive style words that signal a similar design language. */
  private static readonly STYLE_WORDS = new Set([
    'wool', 'merino', 'knit', 'ribbed', 'cable-knit', 'cable', 'denim', 'linen', 'poplin',
    'gingham', 'seersucker', 'twill', 'tailored', 'relaxed', 'brushed', 'structured',
    'single-breasted', 'double-breasted', 'midi', 'crewneck', 'collar', 'lapel',
    'textured', 'soft', 'classic', 'clean', 'crisp', 'airy', 'fluid', 'fitted', 'gathered',
    'everyday', 'timeless', 'layering', 'boxy',
  ]);

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => this.recResizeObserver?.disconnect());

    this.productService.products$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((products) => {
        this.allProducts = products;
        this.updateRecommendations();
      });

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const productId = params.get('product_id');
        this.resetState();
        if (!productId) {
          this.error = 'Product not found.';
          return;
        }
        if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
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
    this.recommendations = [];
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
        this.updateRecommendations();
      },
      error: () => {
        this.loading = false;
        this.error = 'Product not found.';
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

  /* ── You may also like ──────────────────────────── */
  private updateRecommendations(): void {
    const current = this.product;
    const catalogue = this.allProducts;
    if (!current || !catalogue.length) {
      this.recommendations = [];
      return;
    }

    const currentType = this.garmentType(current);
    const currentFamily = ProductDetail.GARMENT_FAMILIES[currentType] ?? '';
    const currentStyles = this.styleTokens(current);
    const currentColors = this.colorTokens(current);

    const scored: ScoredProduct[] = catalogue
      .filter((candidate) => candidate._id !== current._id)
      .map((candidate) => {
        const sameCategory = this.isSameCategory(current, candidate);
        let score = sameCategory ? 100 : 0;

        // Same product type (coat, jacket, shirt, knit, dress…) outranks unrelated garments,
        // and related types within the same family (outerwear, tops…) get a smaller boost.
        const candidateType = this.garmentType(candidate);
        if (currentType && currentType === candidateType) {
          score += 30;
        } else if (currentFamily && currentFamily === (ProductDetail.GARMENT_FAMILIES[candidateType] ?? '')) {
          score += 15;
        }

        // Shared colours.
        const sharedColors = [...this.colorTokens(candidate)].filter((color) => currentColors.has(color)).length;
        score += sharedColors * 12;

        // Shared style / fabric / fit descriptors.
        const sharedStyles = [...this.styleTokens(candidate)].filter((style) => currentStyles.has(style)).length;
        score += Math.min(sharedStyles, 6) * 6;

        // Existing popularity breaks close ties without overriding similarity.
        score += Math.max(0, candidate.popularity ?? 0) * 0.05;

        return { product: candidate, score, sameCategory };
      })
      .sort((a, b) =>
        b.score - a.score ||
        (b.product.popularity ?? 0) - (a.product.popularity ?? 0) ||
        Number(a.product._id) - Number(b.product._id)
      );

    // Every same-category product comes first; only fill up to a full row of four
    // when the category has fewer matches than that, and cap the list at two pages.
    const sameCategoryCount = scored.filter((item) => item.sameCategory).length;
    const total = Math.min(8, Math.max(4, sameCategoryCount));

    this.recommendations = scored.slice(0, total).map(({ product }) => {
      const images = this.cardImages(product);
      return { product, primaryImage: images.primary, hoverImage: images.hover };
    });

    this.refreshCarousel(true);
  }

  private isSameCategory(current: Product, candidate: Product): boolean {
    const currentCategory = (current.category ?? '').trim().toLowerCase();
    const candidateCategory = (candidate.category ?? '').trim().toLowerCase();
    if (currentCategory && candidateCategory) return currentCategory === candidateCategory;

    const currentGender = (current.gender ?? '').trim().toLowerCase();
    const candidateGender = (candidate.gender ?? '').trim().toLowerCase();
    return !!currentGender && currentGender === candidateGender;
  }

  private tokenize(value: string): Set<string> {
    return new Set(value.toLowerCase().match(/[a-z]+(?:-[a-z]+)?/g) ?? []);
  }

  private garmentType(product: Product): string {
    const tokens = this.tokenize(`${product.title} ${product.description ?? ''}`);
    for (const group of ProductDetail.GARMENT_TYPES) {
      if (group.some((keyword) => tokens.has(keyword))) return group[0];
    }
    return '';
  }

  private styleTokens(product: Product): Set<string> {
    const tokens = this.tokenize(`${product.title} ${product.description ?? ''} ${product.material ?? ''}`);
    return new Set([...tokens].filter((token) => ProductDetail.STYLE_WORDS.has(token)));
  }

  private colorTokens(product: Product): Set<string> {
    return new Set((product.colors ?? []).map((color) => color.trim().toLowerCase()).filter(Boolean));
  }

  private cardImages(product: Product): { primary: string; hover: string } {
    const ordered = [...(product.images ?? [])]
      .sort((a, b) => a.displayOrder - b.displayOrder || Number(b.isPrimary) - Number(a.isPrimary))
      .map((image) => image.imageUrl)
      .filter(Boolean);

    const primary = ordered[0] || product.image || '/Banner.png';
    const hover =
      ordered.find((url) => url !== primary) ||
      (product.hoverImage && product.hoverImage !== primary ? product.hoverImage : '');

    return { primary, hover };
  }

  scrollRecommendations(direction: -1 | 1): void {
    const viewport = this.recViewportEl;
    if (!viewport) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    viewport.scrollBy({ left: direction * (viewport.clientWidth + gap), behavior: 'smooth' });
  }

  onRecommendationsScroll(): void {
    this.updateCarouselState();
  }

  /** Wait for the rendered cards to settle, then reset the scroll position and re-measure. */
  private refreshCarousel(resetScroll: boolean): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const viewport = this.recViewportEl;
        if (!viewport) return;
        if (resetScroll) viewport.scrollLeft = 0;
        this.updateCarouselState();
      });
    });
  }

  private updateCarouselState(): void {
    const viewport = this.recViewportEl;
    if (!viewport) {
      this.recCanPrev = false;
      this.recCanNext = false;
      return;
    }
    this.recCanPrev = viewport.scrollLeft > 4;
    this.recCanNext = viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 4;
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.updateCarouselState();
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
}
