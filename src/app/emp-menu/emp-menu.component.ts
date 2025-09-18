import { Component, OnInit } from '@angular/core';
import { MenuServiceService, Food } from '../service/menu-service.service';
import { InHouseService, OrderRequestDto } from '../service/in-house.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TablesService } from '../service/tables.service';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  veg: 'VEG' | 'NON-VEG';
  specialInstructions?: string;
  courseType?:string;
}

@Component({
  selector: 'app-emp-menu',
  templateUrl: './emp-menu.component.html',
  styleUrls: ['./emp-menu.component.css'],
  imports:[CommonModule,FormsModule]
})
export class EmpMenuComponent implements OnInit {

  tableId!: number;
  tableNumber!: number;

  categories: string[] = ['Starters','Soup','Pastas', 'Pizzas', 'Burgers', 'Bread', 'Curries', 'Rice', 'Dessert', 'Beverages'];
  selectedCategory: string = 'Starters';
  menuItems: Food[] = [];

  cart: CartItem[] = [];
  showCart: boolean = false;
  isPlacingOrder: boolean = false;

  constructor(
    private menuService: MenuServiceService,
    private inHouseService: InHouseService,
    private tablesService:TablesService,
    private router: Router
  ) {
      const savedTable = localStorage.getItem('selectedTable');
      if (savedTable) {
        const parsed = JSON.parse(savedTable);
        this.tableId = parsed.tableId;
        this.tableNumber = parsed.tableNumber;
      } else {
        alert('❌ No table selected. Please go back and select a table.');
        this.router.navigate(['/tables']); // or any fallback
      }
  }
  getUserIdFromToken(): string | null {
    const token = localStorage.getItem('jwt');
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId;
    } catch (e) {
      console.error("Invalid JWT", e);
      return null;
    }
  }

  ngOnInit(): void {
    this.loadCart();
    this.fetchMenu(this.selectedCategory);
  }

  fetchMenu(category: string) {
    this.selectedCategory = category;
    this.menuService.getFoodByCategory(category).subscribe({
      next: data => (this.menuItems = data),
      error: err => {
        console.error('Menu fetch error:', err);
        this.menuItems = [];
      }
    });
  }

  getCartItem(id: number): CartItem | undefined {
    return this.cart.find(c => c.id === id);
  }

  addToCart(food: Food) {
    const existing = this.getCartItem(food.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      const item: CartItem = {
        id: food.id,
        name: food.name,
        price: food.price,
        veg: food.veg,
        quantity: 1,
        courseType: 'Full',
        specialInstructions: ''
      };
      this.cart.push(item);
    }
    this.saveCart();
  }

  updateQuantity(item: CartItem, delta: number) {
    const found = this.getCartItem(item.id);
    if (!found) return;

    found.quantity += delta;
    if (found.quantity <= 0) {
      this.cart = this.cart.filter(i => i.id !== item.id);
    }
    this.saveCart();
  }

  getCartTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  loadCart() {
    const data = localStorage.getItem('cart');
    if (data) {
      this.cart = JSON.parse(data);
    }
  }


  placeOrder() {
    if (this.cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const waiterId = this.getUserIdFromToken();
    if (!waiterId) {
      alert('❌ Invalid session. Please log in again.');
      this.router.navigate(['/login']);
      return;
    }

    this.isPlacingOrder = true;

    const payload: OrderRequestDto = {
      orderByType: 'waiter',
      tableId: this.tableId,
      items: this.cart.map(item => ({
        foodId: item.id,
        quantity: item.quantity,
        courseType: item.courseType || 'Full',
        specialInstructions: item.specialInstructions || ''
      }))
    };

    this.inHouseService.placeInHouseOrder(waiterId, payload).subscribe({
      next: (res) => {
        alert(`✅ Order placed! Order ID: ${res.orderId}`);
        this.cart = [];
        this.saveCart();
        this.isPlacingOrder = false;
        this.tablesService.updateTableStatus(this.tableId, 'OCCUPIED').subscribe({
          next: () => console.log('Table status set to OCCUPIED'),
          error: err => console.error('Failed to update table status:', err)
        });
        this.router.navigate(['/tables']);
      },
      error: (err) => {
        console.error('Order failed', err);
        alert('❌ Order failed: ' + (err.error?.message || 'Unknown error'));
        this.isPlacingOrder = false;
      }
    });
  }


  generateBill() {
    const confirmed = window.confirm("Generate bill for this table?");
    if (!confirmed) return;

    const waiterId = this.getUserIdFromToken();
    if (!waiterId) {
      alert('❌ Invalid session. Please log in again.');
      this.router.navigate(['/login']);
      return;
    }

    const paymentMode = 'CASH';

    this.inHouseService.generateBill({
      tableId: this.tableId,
      placedById: waiterId,
      paymentMode
    }).subscribe({
      next: () => {
        alert("✅ Bill generated for table " + this.tableNumber);
        localStorage.removeItem('cart');
        this.router.navigate(['/bill']);
      },
      error: err => {
        console.error(err);
        alert("❌ Table has no orders/Nothing Served");
      }
    });
  }

}

