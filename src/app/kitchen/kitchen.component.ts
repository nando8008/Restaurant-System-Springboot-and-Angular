import { Component, OnInit , OnDestroy} from '@angular/core';
import { KitchenService } from '../service/kitchen.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';


export interface KitchenItem {
  id: number;
  status: string;
  startedAt?: string | null;
  completedAt?: string | null;
  chefId?: number | string | null;
  quantity: number;
  specialInstructions: string;
  isPrepared: boolean;
  foodName: string;
  courseType: string;
  serveOrder: number;
  isReady: boolean;
  delivered: boolean;
  tableNumber?: number | null;
}


@Component({
  selector: 'app-kitchen',
  templateUrl: './kitchen.component.html',
  styleUrls: ['./kitchen.component.css'],
  imports:[CommonModule]
})
export class KitchenComponent implements OnInit {
  items: KitchenItem[] = [];
  isLoading = false;
  intervalId: any;

  constructor(private kitchenService: KitchenService,private router:Router) {}

  ngOnInit(): void {
    this.fetchItems();
      this.intervalId = setInterval(() => {
      this.fetchItems();
    }, 5000);
  }

  fetchItems() {
    this.isLoading = true;
    this.kitchenService.getAll().subscribe({
      next: data => {
        this.items = data.filter(item => item.status !== 'READY');
        this.isLoading = false;
      },
      error: err => {
        console.error('Error fetching kitchen items:', err);
        this.isLoading = false;
      }
    });
  }
  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  nextStatus(current: string): string {
    switch (current) {
      case 'PENDING': return 'PREPARING';
      case 'PREPARING': return 'READY';
      default: return current;
    }
  }

  getStatusClass(status: string): string {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'status-pending';
      case 'PREPARING':
        return 'status-preparing';
      case 'READY':
        return 'status-ready';
      default:
        return '';
    }
  }

  updateStatus(item: KitchenItem) {
    const next = this.nextStatus(item.status);
    if (next === item.status) return;

    this.kitchenService.updateStatus(item.id, next).subscribe({
      next: updated => {
        if (updated.status === 'READY') {
          this.items = this.items.filter(i => i.id !== item.id);
        } else {
          item.status = updated.status;
          item.startedAt = updated.startedAt;
          item.completedAt = updated.completedAt;
        }
      },
      error: err => console.error('Status update failed:', err)
    });
  }
  logout() {
    localStorage.clear();
    this.router.navigate(['/home']);
  }
}
