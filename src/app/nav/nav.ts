import { Component, HostListener, OnDestroy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';
import { AuthService } from '../service/auth-service';

type MegaKey = 'men' | 'women';

interface NavMenuItem {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
  emphasis?: boolean;
}

interface MegaMenu {
  key: MegaKey;
  title: string;
  links: NavMenuItem[];
  columns: NavMenuItem[][];
  featureProductId: string;
  viewAll: NavMenuItem;
}

/** Link into the existing product listing, scoped to a gender and optional garment category. */
function listingLink(
  label: string,
  gender: MegaKey,
  category?: string,
  extra: Record<string, string> = {},
  emphasis = false
): NavMenuItem {
  const queryParams: Record<string, string> = { gender };
  if (category) queryParams['category'] = category;
  Object.assign(queryParams, extra);
  return { label, route: '/product-page', queryParams, emphasis };
}

function toColumns(items: NavMenuItem[]): NavMenuItem[][] {
  const middle = Math.ceil(items.length / 2);
  return [items.slice(0, middle), items.slice(middle)];
}

const MEN_LINKS: NavMenuItem[] = [
  listingLink('New Collection', 'men', undefined, {}, true),
  listingLink('New Arrivals', 'men', undefined, { sort: 'newest' }, true),
  listingLink('Clothing', 'men', 'Clothing'),
  listingLink('Trousers', 'men', 'Trousers'),
  listingLink('Suits', 'men', 'Suits'),
  listingLink('Jackets', 'men', 'Jackets'),
  listingLink('Coats', 'men', 'Coats'),
  listingLink('Shirts', 'men', 'Shirts'),
  listingLink('Knitwear', 'men', 'Knitwear'),
  listingLink('Jeans', 'men', 'Jeans'),
  listingLink('Polos', 'men', 'Polos'),
  listingLink('Sweatshirts', 'men', 'Sweatshirts'),
  listingLink('Shoes & Accessories', 'men', 'Shoes & Accessories'),
];

const WOMEN_LINKS: NavMenuItem[] = [
  listingLink('New Collection', 'women', undefined, {}, true),
  listingLink('New Arrivals', 'women', undefined, { sort: 'newest' }, true),
  listingLink('Clothing', 'women', 'Clothing'),
  listingLink('Dresses', 'women', 'Dresses'),
  listingLink('Tops', 'women', 'Tops'),
  listingLink('Trousers', 'women', 'Trousers'),
  listingLink('Skirts', 'women', 'Skirts'),
  listingLink('Jackets', 'women', 'Jackets'),
  listingLink('Coats', 'women', 'Coats'),
  listingLink('Knitwear', 'women', 'Knitwear'),
  listingLink('Jeans', 'women', 'Jeans'),
  listingLink('Shoes & Accessories', 'women', 'Shoes & Accessories'),
];

@Component({
  selector: 'app-nav',
  imports: [RouterLink, AsyncPipe, FormsModule],
  templateUrl: './nav.html',
  styleUrl: './nav.css'
})
export class Nav implements OnDestroy {
  is_show = false;
  searchOpen = false;
  searchTerm = '';

  /** Gender whose mega-menu is currently open (hover, click or touch). */
  activeMega: MegaKey | null = null;
  /** Last opened menu, kept while the panel fades out so its content does not collapse. */
  lastMega: MegaKey = 'men';
  /** Accordion section expanded inside the mobile drawer. */
  mobileSection: MegaKey | null = null;

  readonly mobileMenuKeys: MegaKey[] = ['men', 'women'];

  readonly megaMenus: Record<MegaKey, MegaMenu> = {
    men: {
      key: 'men',
      title: 'Men',
      links: MEN_LINKS,
      columns: toColumns(MEN_LINKS),
      featureProductId: '16',
      viewAll: listingLink('View all', 'men'),
    },
    women: {
      key: 'women',
      title: 'Women',
      links: WOMEN_LINKS,
      columns: toColumns(WOMEN_LINKS),
      featureProductId: '21',
      viewAll: listingLink('View all', 'women'),
    },
  };

  readonly helpMenu: NavMenuItem[] = [
    { label: 'About', route: '/about' },
    { label: 'Contact', route: '/contact' },
    { label: 'FAQ', route: '/faq' },
    { label: 'Returns', route: '/returns' },
  ];

  private megaCloseTimer?: ReturnType<typeof setTimeout>;
  /** True when the open menu was opened by hovering, so the following click keeps it open. */
  private megaOpenedByHover = false;

  constructor(
    public cartService: CartService,
    public productService: ProductService,
    public authService: AuthService,
    private router: Router
  ) {}

  /* ── Mega menu ──────────────────────────────────── */
  openMega(key: MegaKey): void {
    this.clearMegaTimer();
    this.lastMega = key;
    this.activeMega = key;
    this.megaOpenedByHover = false;
    if (this.searchOpen) this.searchOpen = false;
  }

  /** Hovering a trigger opens its menu; the click that follows on touch/trackpad keeps it open. */
  hoverMega(key: MegaKey): void {
    if (this.activeMega === key) {
      this.clearMegaTimer();
      return;
    }
    this.openMega(key);
    this.megaOpenedByHover = true;
  }

  scheduleMegaClose(): void {
    this.clearMegaTimer();
    this.megaCloseTimer = setTimeout(() => {
      this.activeMega = null;
      this.megaOpenedByHover = false;
      this.megaCloseTimer = undefined;
    }, 180);
  }

  cancelMegaClose(): void {
    this.clearMegaTimer();
  }

  toggleMega(key: MegaKey): void {
    this.clearMegaTimer();
    if (this.activeMega === key) {
      if (this.megaOpenedByHover) {
        this.megaOpenedByHover = false;
        return;
      }
      this.activeMega = null;
      return;
    }
    this.openMega(key);
  }

  closeMega(): void {
    this.clearMegaTimer();
    this.activeMega = null;
    this.megaOpenedByHover = false;
  }

  private clearMegaTimer(): void {
    if (this.megaCloseTimer !== undefined) {
      clearTimeout(this.megaCloseTimer);
      this.megaCloseTimer = undefined;
    }
  }

  featuredProduct(key: MegaKey, products: Product[]): Product | null {
    const featuredId = this.megaMenus[key].featureProductId;
    return (
      products.find((product) => (product.id ?? product._id) === featuredId) ??
      products.find((product) => (product.gender ?? '').toLowerCase() === key) ??
      null
    );
  }

  featuredImage(product: Product): string {
    const images = [...(product.images ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
    const primary = images.find((image) => image.isPrimary) ?? images[0];
    return primary?.imageUrl || product.image || '';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.activeMega) return;
    const target = event.target;
    if (target instanceof Element && target.closest('.nav-mega__trigger, .mega-panel')) return;
    this.closeMega();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.activeMega) this.closeMega();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) this.closeMega();
  }

  ngOnDestroy(): void {
    this.clearMegaTimer();
  }

  /* ── Mobile drawer ──────────────────────────────── */
  toggleMenu(): void {
    this.is_show = !this.is_show;
    if (this.is_show) {
      this.closeMega();
      this.searchOpen = false;
    } else {
      this.mobileSection = null;
    }
  }

  closeMenu(): void {
    this.is_show = false;
    this.mobileSection = null;
  }

  toggleMobileSection(key: MegaKey): void {
    this.mobileSection = this.mobileSection === key ? null : key;
  }

  /* ── Search / account ───────────────────────────── */
  toggleSearch(): void {
    this.searchOpen = !this.searchOpen;
    if (this.searchOpen) this.closeMega();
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
