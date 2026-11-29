import { Component } from '@angular/core';
import { CartService } from '../service/cart-service';
import { Product, ProductService } from '../service/product-service';
import { Content} from '../content/content';
import { AsyncPipe } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-page',
  imports: [Content, AsyncPipe, FormsModule],
  templateUrl: './product-page.html',
  styleUrl: './product-page.css'
})
export class ProductPage {
  searchTerm = '';
  selectedCategory = 'all';

   constructor (public cartService: CartService, public productService: ProductService, private route: ActivatedRoute) {
      const categoryFromRoute = this.route.snapshot.queryParamMap.get('category');
      this.selectedCategory = categoryFromRoute ?? 'all';
      this.route.queryParamMap.subscribe(params => {
        const nextCategory = params.get('category');
        if (nextCategory) {
          this.selectedCategory = nextCategory;
        } else {
          this.selectedCategory = 'all';
        }
      });
      }
  
    protected title = 'ClotheShop';
  
      addToCart(product: any): void {
         this.cartService.addToCart(product);
      } 

      categories(products: Product[]): string[] {
        return [...new Set(products.map(product => product.category).filter((category): category is string => !!category))];
      }

      filterProducts(products: Product[]): Product[] {
        const query = this.searchTerm.trim().toLowerCase();
        return products.filter(product => {
          const normalizedCategory = (product.category ?? '').trim().toLowerCase();
          const matchesCategory = this.selectedCategory === 'all' || normalizedCategory === this.selectedCategory.trim().toLowerCase();
          const searchableText = `${product.title} ${product.description ?? ''} ${product.category ?? ''}`.toLowerCase();
          return matchesCategory && (!query || searchableText.includes(query));
        });
      }

        is_show: boolean = false;
      toggleMenu():void {
        this.is_show = !this.is_show;
      }
}
