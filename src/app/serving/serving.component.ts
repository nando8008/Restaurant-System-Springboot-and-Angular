import { Component, OnInit } from '@angular/core';
import { ServingService, ServeGroup } from '../service/serving.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-serving',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './serving.component.html',
  styleUrls: ['./serving.component.css']
})
export class ServingComponent implements OnInit {
  serveGroups: ServeGroup[] = [];
  isLoading = false;

  constructor(private servingService: ServingService) {}

  ngOnInit(): void {
    this.fetchGroups();
  }

  fetchGroups(): void {
    this.isLoading = true;
    this.servingService.getPendingServeGroups().subscribe({
      next: (data) => {
        this.serveGroups = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to fetch serving data', err);
        this.isLoading = false;
      }
    });
  }

  markAsDelivered(groupId: number): void {
    this.servingService.markDelivered(groupId).subscribe({
      next: () => {
        this.serveGroups = this.serveGroups.filter(g => g.groupId !== groupId);
      },
      error: (err) => {
        console.error('Failed to mark as delivered', err);
      }
    });
  }
}
