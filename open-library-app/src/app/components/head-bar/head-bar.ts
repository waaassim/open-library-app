import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-head-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './head-bar.html',
  styleUrls: ['./head-bar.css']
})
export class HeadBarComponent {
  cartCount$: Observable<number>;
  cartItems$: Observable<any[]>;
  open = false;

  constructor(private cart: CartService) {
    this.cartCount$ = this.cart.count();
    this.cartItems$ = this.cart.getItems();
  }

  toggle() {
    this.open = !this.open;
  }

  remove(title: string) {
    this.cart.remove(title);
  }

  clear() {
    this.cart.clear();
  }
}


