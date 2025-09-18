import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveryGroup, ServingService } from '../service/serving.service';

@Component({
  selector: 'app-deliveries',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './deliveries.component.html',
  styleUrls: ['./deliveries.component.css']
})
export class DeliveryComponent implements OnInit {
  deliveries: DeliveryGroup[] = [];
  isLoading = false;

  constructor(private deliveryService: ServingService) {}

  ngOnInit(): void {
    this.fetchDeliveries();
  }

  fetchDeliveries(): void {
    this.isLoading = true;
    this.deliveryService.getPendingDeliveries().subscribe({
      next: (data) => {
        this.deliveries = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to fetch deliveries', err);
        this.isLoading = false;
      }
    });
  }

  markAsDelivered(groupId: number): void {
    this.deliveryService.markDelivered(groupId).subscribe({
      next: () => {
        this.deliveries = this.deliveries.filter(g => g.groupId !== groupId);
      },
      error: (err) => {
        console.error('Failed to mark delivery as complete', err);
      }
    });
  }
}