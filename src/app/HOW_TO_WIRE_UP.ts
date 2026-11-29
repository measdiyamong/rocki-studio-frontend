// app.config.ts  — add these to your existing config
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './interceptor/interceptors/auth-interceptor';


export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor])   // ← attaches JWT automatically
    ),
  ],
};


// ─── app.routes.ts — add these routes ────────────────────────────────────────
// import { LoginComponent }    from './auth/login/login.component';
// import { RegisterComponent } from './auth/register/register.component';
// import { authGuard }         from './guards/auth.guard';
//
// { path: 'login',    component: LoginComponent },
// { path: 'register', component: RegisterComponent },
// { path: 'wishlist', component: WishlistComponent, canActivate: [authGuard] },
// { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
// { path: 'account',  canActivate: [authGuard], children: [...] },