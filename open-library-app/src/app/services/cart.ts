import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CartItem {
  id?: string;
  title: string;
  cover_id?: number;
  price?: number;
  quantity?: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private storageKey = 'openlib_cart_v1';
  private items: CartItem[] = [];
  private items$ = new BehaviorSubject<CartItem[]>([]);

  constructor() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        this.items = Array.isArray(parsed) ? parsed : [];
        this.items$.next(this.items.slice());
      }
    } catch (e) {
      // ignore JSON parse/localStorage errors
    }
  }

  getItems(): Observable<CartItem[]> {
    return this.items$.asObservable();
  }

  add(item: CartItem) {
    const existing = this.items.find(i => i.title === item.title);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
    } else {
      this.items.push({ ...item, quantity: item.quantity || 1 });
    }
    this.items$.next(this.items.slice());
    this.save();
  }

  remove(title: string) {
    this.items = this.items.filter(i => i.title !== title);
    this.items$.next(this.items.slice());
    this.save();
  }

  clear() {
    this.items = [];
    this.items$.next([]);
    this.save();
  }

  count(): Observable<number> {
    return new Observable(sub => {
      sub.next(this.items.reduce((s, i) => s + (i.quantity || 0), 0));
      const subItems = this.items$.subscribe(list => sub.next(list.reduce((s, i) => s + (i.quantity || 0), 0)));
      return () => subItems.unsubscribe();
    });
  }

  private save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch (e) {
      // ignore quota / storage errors
    }
  }
}
