import { Routes } from '@angular/router';
import { Home } from './home/home';
import { ProductDetail } from './product-detail/product-detail';
import { Checkout } from './checkout/checkout';
import { ProductPage } from './product-page/product-page';
import { LoginComponent } from './login/login';
import { Register } from './register/register';
import { ForgotPassword } from './forgot-password/forgot-password';
import { InfoPage } from './info-page/info-page';
import { OrderComplete } from './order-complete/order-complete';
import { Wishlist } from './wishlist/wishlist';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'cart',
        redirectTo: 'checkout',
        pathMatch: 'full'
    },
    {
        path: 'ProductDetail',
        component: ProductDetail
    },
    {
        path: 'checkout',
        component: Checkout
    },
    {
        path: 'product-page',
        component: ProductPage
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'forgot-password',
        component: ForgotPassword
    },
    {
        path: 'contact',
        component: InfoPage,
        data: { page: 'contact' }
    },
    {
        path: 'about',
        component: InfoPage,
        data: { page: 'about' }
    },
    {
        path: 'faq',
        component: InfoPage,
        data: { page: 'faq' }
    },
    {
        path: 'returns',
        component: InfoPage,
        data: { page: 'returns' }
    },
    {
        path: 'order-complete/:id',
        component: OrderComplete
    },
    {
        path: 'wishlist',
        component: Wishlist
    }

];



