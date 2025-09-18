import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { AlltimeService } from '../service/alltime.service';

@Component({
  selector: 'app-order-bill',
  templateUrl: './order-bill.component.html',
  styleUrls: ['./order-bill.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class OrderBillComponent implements OnInit {
  orderId!: number;
  discountCode: string = '';
  applyServiceCharge: boolean = true;
  pdfUrl: SafeResourceUrl | null = null;
  isLoading = true;
  hasError = false;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    private alltimeService: AlltimeService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.orderId = +params['orderId'];
      this.fetchPdf();
    });
  }

  fetchPdf(): void {
    this.alltimeService.getOrderBillPdf(this.orderId)
      .subscribe({
        next: blob => {
          const blobUrl = URL.createObjectURL(blob);
          this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
          this.isLoading = false;
        },
        error: err => {
          console.error('Failed to load PDF:', err);
          this.hasError = true;
          this.isLoading = false;
        }
      });
  }
}
