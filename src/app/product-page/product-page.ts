import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Content, QuickAddPayload } from '../content/content';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';
import { colorHex } from '../shared/color';
import { SIZE_ORDER } from '../shared/color';

interface PriceFilter {
  key: 'all' | 'under50' | 'mid' | 'over80';
  label: string;
}

@Component({
  selector: 'app-product-page',
  imports: [Content, AsyncPipe, FormsModule],
  templateUrl: './product-page.html',
  styleUrl: './product-page.css'
})
export class ProductPage {
  searchTerm = '';
  selectedCategory = 'all';
  selectedGender = 'all';
  selectedSizes = new Set<string>();
  selectedColors = new Set<string>();
  priceFilter: PriceFilter['key'] = 'all';
  sortKey: 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'popular' = 'featured';
  filtersOpen = false;
  /** "Shop for" (gender) filter is collapsed by default; toggle via the eye icon. */
  genderFilterOpen = false;

  readonly genders = [
    { key: 'all', label: 'Everyone' },
    { key: 'men', label: 'Men' },
    { key: 'women', label: 'Women' },
    { key: 'unisex', label: 'Unisex' },
  ];

  readonly priceFilters: PriceFilter[] = [
    { key: 'all', label: 'All prices' },
    { key: 'under50', label: 'Under $50' },
    { key: 'mid', label: '$50 – $80' },
    { key: 'over80', label: 'Over $80' },
  ];

  readonly sortOptions = [
    { key: 'featured', label: 'Featured' },
    { key: 'newest', label: 'Newest' },
    { key: 'price-asc', label: 'Price: low to high' },
    { key: 'price-desc', label: 'Price: high to low' },
    { key: 'popular', label: 'Most popular' },
  ];

  constructor(
    public cartService: CartService,
    public productService: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.route.queryParamMap.subscribe(params => {
      this.selectedCategory = params.get('category') ?? 'all';
      this.searchTerm = params.get('search') ?? '';
      this.selectedGender = params.get('gender') ?? 'all';
      if (this.selectedGender !== 'all') {
        this.genderFilterOpen = true;
      }
      const sort = params.get('sort');
      if (sort === 'newest' || sort === 'price-asc' || sort === 'price-desc' || sort === 'popular' || sort === 'featured') {
        this.sortKey = sort;
      }
    });
  }

  addToCart(payload: QuickAddPayload): void {
    this.cartService.addToCart(payload.product, { size: payload.size, color: payload.color });
  }

  /* ── Filter helpers ─────────────────────────────── */
  categories(products: Product[]): { key: string; label: string }[] {
    const categories = [...new Set(products.map(p => p.category).filter((c): c is string => !!c))];
    categories.sort();
    if (
      this.selectedCategory !== 'all' &&
      !categories.some(c => c.toLowerCase() === this.selectedCategory.toLowerCase())
    ) {
      categories.push(this.selectedCategory);
    }
    return [
      { key: 'all', label: 'All' },
      ...categories.map(c => ({ key: c, label: c })),
    ];
  }

  availableSizes(products: Product[]): string[] {
    const sizes = new Set<string>();
    products.forEach(p => (p.sizes ?? []).forEach(s => sizes.add(s)));
    return [...sizes].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a);
      const ib = SIZE_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  availableColors(products: Product[]): string[] {
    const colors = new Set<string>();
    products.forEach(p => (p.colors ?? []).forEach(c => colors.add(c)));
    return [...colors].sort();
  }

  colorHex(name: string): string {
    return colorHex(name);
  }

  toggleSize(size: string): void {
    if (this.selectedSizes.has(size)) {
      this.selectedSizes.delete(size);
    } else {
      this.selectedSizes.add(size);
    }
  }

  toggleColor(color: string): void {
    if (this.selectedColors.has(color)) {
      this.selectedColors.delete(color);
    } else {
      this.selectedColors.add(color);
    }
  }

  clearFilters(): void {
    this.selectedCategory = 'all';
    this.selectedGender = 'all';
    this.selectedSizes.clear();
    this.selectedColors.clear();
    this.priceFilter = 'all';
    this.searchTerm = '';
    this.sortKey = 'featured';
    this.filtersOpen = false;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  get activeFilterCount(): number {
    let count = 0;
    if (this.selectedCategory !== 'all') count++;
    if (this.selectedGender !== 'all') count++;
    count += this.selectedSizes.size + this.selectedColors.size;
    if (this.priceFilter !== 'all') count++;
    if (this.searchTerm) count++;
    return count;
  }

  /** Homepage tiles and mega-menu categories that group products by garment keywords. */
  private readonly collectionKeywords: Record<string, string[]> = {
    clothing: ['coat', 'jacket', 'blazer', 'overshirt', 'shirt', 'polo', 'sweater', 'dress', 'skirt', 'tee', 'trouser', 'knit', 'denim'],
    outerwear: ['coat', 'jacket', 'blazer', 'overshirt'],
    'casual essentials': ['shirt', 'polo', 'sweater', 'dress', 'skirt', 'tee', 'trouser'],
    'casual-essentials': ['shirt', 'polo', 'sweater', 'dress', 'skirt', 'tee', 'trouser'],
    trousers: ['trouser', 'pants', 'chino'],
    suits: ['suit', 'blazer'],
    jackets: ['jacket', 'blazer', 'overshirt'],
    coats: ['coat', 'overcoat'],
    shirts: ['shirt', 'overshirt'],
    knitwear: ['knit', 'sweater', 'cardigan'],
    jeans: ['jeans', 'denim'],
    polos: ['polo'],
    sweatshirts: ['sweatshirt', 'hoodie'],
    dresses: ['dress'],
    tops: ['top', 'shirt', 'blouse', 'tee', 'sweater', 'knit', 'cardigan'],
    skirts: ['skirt'],
    'shoes & accessories': ['shoe', 'sneaker', 'boot', 'accessor', 'bag', 'belt'],
  };

  private matchesCategory(product: Product, selectedCategory: string): boolean {
    const selected = selectedCategory.trim().toLowerCase();
    if ((product.category ?? '').trim().toLowerCase() === selected) return true;
    const keywords = this.collectionKeywords[selected];
    if (!keywords) return false;
    const title = (product.title ?? '').toLowerCase();
    return keywords.some(keyword => title.includes(keyword));
  }

  filterProducts(products: Product[]): Product[] {
    const query = this.searchTerm.trim().toLowerCase();
    return products.filter(product => {
      if (this.selectedCategory !== 'all' && !this.matchesCategory(product, this.selectedCategory)) return false;

      if (this.selectedGender !== 'all' && (product.gender ?? 'unisex') !== this.selectedGender) return false;

      if (this.selectedSizes.size) {
        const sizes = product.sizes ?? [];
        const matches = [...this.selectedSizes].some(size => sizes.includes(size));
        if (!matches) return false;
      }

      if (this.selectedColors.size) {
        const colors = product.colors ?? [];
        const matches = [...this.selectedColors].some(color => colors.includes(color));
        if (!matches) return false;
      }

      if (this.priceFilter === 'under50' && product.price >= 50) return false;
      if (this.priceFilter === 'mid' && (product.price < 50 || product.price > 80)) return false;
      if (this.priceFilter === 'over80' && product.price <= 80) return false;

      if (query) {
        const text = `${product.title} ${product.description ?? ''} ${product.category ?? ''}`.toLowerCase();
        if (!text.includes(query)) return false;
      }

      return true;
    });
  }

  sortProducts(products: Product[]): Product[] {
    const list = [...products];
    switch (this.sortKey) {
      case 'newest':
        return list.sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta || Number(b.id ?? b._id) - Number(a.id ?? a._id);
        });
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'popular':
        return list.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
      default:
        return list.sort((a, b) =>
          (b.popularity ?? 0) - (a.popularity ?? 0) || Number(a.id ?? a._id) - Number(b.id ?? b._id)
        );
    }
  }
}