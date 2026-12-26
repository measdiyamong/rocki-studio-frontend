import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './footer/footer';
import { Nav } from './nav/nav';
import { CartDrawer } from './cart-drawer/cart-drawer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Footer, Nav, CartDrawer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
