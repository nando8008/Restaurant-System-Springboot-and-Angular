import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
<<<<<<< HEAD
import { MenuServiceService, Food } from '../services/menu-service.service';
import { forkJoin } from 'rxjs';

=======
import { MenuServiceService, Food } from '../service/menu-service.service';
import { CartServiceService, CartItem } from '../service/cart-service.service';
import { forkJoin } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

declare const bootstrap: any;
>>>>>>> master

@Component({
  standalone: true,
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css'],
<<<<<<< HEAD
  imports: [CommonModule]
})
export class MenuComponent implements OnInit {
  categories = ['Starters', 'Pizzas', 'Burgers', 'Bread', 'Curries', 'Rice', 'Dessert', 'Beverages'];
  menuData: { name: string; items: Food[] }[] = [];
  quantityMap: { [foodId: number]: number } = {}; 

  constructor(private menuService: MenuServiceService) {}

  ngOnInit(): void {
    const observables = this.categories.map(category =>
      this.menuService.getFoodByCategory(category)
    );

    forkJoin(observables).subscribe({
      next: results => {
        this.menuData = this.categories.map((category, index) => ({
          name: category,
          items: results[index]
        }));
      },
      error: err => console.error('Failed to load menu:', err)
    });
  }
=======
  imports: [CommonModule,FormsModule, HttpClientModule]
})
export class MenuComponent implements OnInit {
  categories = ['Starters','Soup','Pastas', 'Pizzas', 'Burgers', 'Bread', 'Curries', 'Rice', 'Dessert', 'Beverages','All'];
  selectedCategory: string = this.categories[0];
  menuItems: Food[] = [];
  quantityMap: { [foodId: number]: number } = {};
  selectedItem: Food | null = null;
  

  constructor(
    private menuService: MenuServiceService,
    private cartService: CartServiceService,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {}

  isMenuRoute(): boolean {
    return this.router.url === '/menu';
  }

  ngOnInit(): void {
    this.fetchMenu(this.selectedCategory);

    this.cartService.cartItems$.subscribe(items => {
      this.quantityMap = {};
      for (let item of items) {
        this.quantityMap[item.foodId] = item.quantity;
      }
    });
  }

  fetchMenu(category: string): void {
    if (this.selectedCategory === category && this.menuItems.length > 0) return;

    this.selectedCategory = category;
    this.menuService.getFoodByCategory(category).subscribe({
      next: items => this.menuItems = items,
      error: err => console.error('Failed to load items for', category, err)
    });
  }

>>>>>>> master
  getQuantity(id: number): number {
    return this.quantityMap[id] || 0;
  }

<<<<<<< HEAD
  addToCart(item: Food): void {
    this.quantityMap[item.id] = 1;
  }

  increaseQty(item: Food): void {
    this.quantityMap[item.id] = (this.quantityMap[item.id] || 0) + 1;
  }

  decreaseQty(item: Food): void {
    if (this.quantityMap[item.id] > 1) {
      this.quantityMap[item.id]--;
    } else {
      delete this.quantityMap[item.id];
    }
  }
  
=======
  addToCart(food: Food): void {
    const token = localStorage.getItem('jwt');
    if (!token) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }
    this.cartService.addToCart({
      foodId: food.id,
      foodName: food.name,
      quantity: 1,
      unitPrice: food.price
    });
    this.quantityMap[food.id] = 1;
    this.cdRef.markForCheck();
    this.router.navigate(['/orderNow']);
  }

  increaseQty(food: Food): void {
    const item: CartItem = {
      id: 0,
      foodId: food.id,
      foodName: food.name,
      quantity: this.getQuantity(food.id),
      unitPrice: food.price
    };
    this.cartService.increaseQty(item);
  }

  decreaseQty(food: Food): void {
    const item: CartItem = {
      id: 0,
      foodId: food.id,
      foodName: food.name,
      quantity: this.getQuantity(food.id),
      unitPrice: food.price
    };
    this.cartService.decreaseQty(item);
  }
  promptOrder(item: Food): void {
    this.selectedItem = item;
    const modalElement = document.getElementById('orderPromptModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  confirmOrder(): void {
    if (this.selectedItem) {
      this.addToCart(this.selectedItem);
      this.selectedItem = null;
      const modal = bootstrap.Modal.getInstance(document.getElementById('orderPromptModal'));
      modal.hide();
    }
  }

  onSearch(): void {
    if (this.selectedCategory !== 'All') {
      this.fetchMenu('All');
    }
  }
  searchText: string = '';

  get filteredMenuItems(): Food[] {
    if (!this.searchText.trim()) return this.menuItems;
    const lowerSearch = this.searchText.toLowerCase();
    return this.menuItems.filter(item =>
      item.name.toLowerCase().includes(lowerSearch) ||
      item.description.toLowerCase().includes(lowerSearch)
    );
  }
>>>>>>> master
}
