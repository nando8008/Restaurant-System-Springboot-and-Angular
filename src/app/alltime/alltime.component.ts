import { Component, OnInit } from '@angular/core';
import { AlltimeService, Order } from '../service/alltime.service';
import { CartServiceService } from '../service/cart-service.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';

declare var bootstrap: any;

@Component({
  selector: 'app-alltime',
  templateUrl: './alltime.component.html',
  styleUrls: ['./alltime.component.css'],
  standalone:true,
  imports: [CommonModule]
})
export class AlltimeComponent implements OnInit {
  orders: Order[] = [];
  isLoading = true;
  pdfUrl: any = null;
  isPdfLoading = false;
  pdfError = false;

  constructor(private alltimeService: AlltimeService,private cartService:CartServiceService, private router:Router,private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.alltimeService.getOrdersForCurrentCustomer().subscribe({
      next: (data) => {
        this.orders = data.sort(
          (a, b) => new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime()
        );
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.isLoading = false;
      },
    });
  }

  reorderItems(order: Order): void {
    for (const group of order.groups) {
      for (const item of group.items) {
        this.cartService.addToCart({
          foodId: item.food.id,
          foodName: item.food.name,
          quantity: item.quantity,
          unitPrice: item.food.price,
          specialInstructions: item.specialInstructions || ''
        });
      }
    }
    this.router.navigate(['/orderNow']);
  }
  openBillModal(orderId: number): void {
    this.pdfUrl = null;
    this.pdfError = false;
    this.isPdfLoading = true;

    this.alltimeService.getOrderBillPdf(orderId).subscribe({
      next: (blob) => {
        const blobUrl = URL.createObjectURL(blob);
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
        this.isPdfLoading = false;

        // Open modal
        const modal = new bootstrap.Modal(document.getElementById('billModal')!);
        modal.show();
      },
      error: () => {
        this.pdfError = true;
        this.isPdfLoading = false;
      },
    });
  }

}
