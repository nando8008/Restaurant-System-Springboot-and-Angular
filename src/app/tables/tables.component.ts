import { Component, OnInit } from '@angular/core';
import { TablesService } from '../service/tables.service';
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ServingService } from '../service/serving.service';


export interface Table {
  id: number;
  tableNumber: number;
  capacity:number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'NEEDS_ATTENTION' | 'RESERVED';
}

@Component({
  selector: 'app-tables',
  templateUrl: './tables.component.html',
  styleUrls: ['./tables.component.css'],
  imports:[CommonModule,FormsModule]
})
export class TablesComponent implements OnInit {
  
  tables: Table[] = [];
  readyCount: number = 0;
  deliveryCount: number = 0;
  intervalId: any;

  constructor(private tablesService: TablesService, private servingService:ServingService,private router:Router) {}

  ngOnInit(): void {
    this.tablesService.getAllTables().subscribe((data) => {
      this.tables = data;
    });

    this.fetchReadyToServeCount();
    this.fetchTables();
    this.fetchDeliveryCount();

    this.intervalId = setInterval(() => {
      this.fetchReadyToServeCount();
      this.fetchTables();
      this.fetchDeliveryCount();
    }, 10000);
  }

  takeOrder(table: Table, event: MouseEvent) {
    const tableInfo = {
      tableId: table.id,
      tableNumber: table.tableNumber
    };
    localStorage.setItem('selectedTable', JSON.stringify(tableInfo));
    this.router.navigate(['/empMenu']);
  }

  onStatusSelect(table: Table, newStatus: Table['status']) {
    if (table.status === newStatus) return;

    this.tablesService.updateTableStatus(table.id, newStatus).subscribe({
      next: (updated) => {
        table.status = updated.status;
      },
      error: (err) => {
        console.error('Failed to update status:', err);
        alert('❌ Failed to update table status');
      }
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/home']);
  }
  goToServe() {
    this.router.navigate(['/serving']);
  }
  goToDeliveries() {
    this.router.navigate(['/deliveries']);
  }
  
  fetchReadyToServeCount() {
    this.servingService.getPendingServeGroups().subscribe({
      next: (groups) => {
        this.readyCount = groups.length;
      },
      error: (err) => {
        console.error('Failed to load serve groups:', err);
      }
    });
  }
  fetchTables() {
    this.tablesService.getAllTables().subscribe((data) => {
      this.tables = data.map(table => {
      if (table.tableNumber === 100) {
        return { ...table, status: 'OCCUPIED' }; // Force status
      }
      return table;
    });
  });
  }
  fetchDeliveryCount() {
    this.servingService.getPendingDeliveries().subscribe({
      next: (deliveries) => {
        this.deliveryCount = deliveries.length;
      },
      error: (err) => {
        console.error('Failed to load delivery groups:', err);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
