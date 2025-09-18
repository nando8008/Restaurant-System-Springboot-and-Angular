import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { InHouseService } from '../service/in-house.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-bill',
  templateUrl: './bill.component.html',
  styleUrls: ['./bill.component.css'],
  standalone: true,
  imports: [CommonModule,FormsModule]
})
export class BillComponent implements OnInit {

  tableId!: number;
  loading: boolean = true;
  error: string = '';
  pdfUrl?: SafeResourceUrl;
  discountCode: string = '';
  applyServiceCharge: boolean = true;
  paying: boolean = false;
  paymentSuccess: boolean = false;
  paymentError: string = '';

  constructor(
    private router: Router,
    private inHouseService: InHouseService,
    private sanitizer: DomSanitizer
  ) {
    const savedTable = localStorage.getItem('selectedTable');
    if (savedTable) {
      const parsed = JSON.parse(savedTable);
      this.tableId = parsed.tableId;
    } else {
      alert('❌ No table selected. Please go back and select a table.');
      this.router.navigate(['/tables']);
    }
  }

  ngOnInit(): void {
    this.downloadPdf();
  }

  downloadPdf() {
    this.inHouseService.getBillPdf(this.tableId, this.discountCode, this.applyServiceCharge).subscribe({
      next: (pdfBlob: Blob) => {
        const blob = new Blob([pdfBlob], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.loading = false;
      },
      error: (err) => {
        console.error('PDF fetch error', err);
        this.loading = false;
        this.error = 'Failed to generate bill.';
      }
    });
  }

  applyChangesAndRegenerate() {
    this.loading = true;
    this.error = '';

    const billRequest = {
      tableId: this.tableId,
      placedById: 'in-house-1', 
      paymentMode: 'CASH',  
      discountCode: this.discountCode,
      applyServiceCharge: this.applyServiceCharge
    };

    this.inHouseService.generateBill(billRequest).subscribe({
      next: () => {
        this.inHouseService.getBillPdf(this.tableId, this.discountCode, this.applyServiceCharge).subscribe({
          next: (pdfBlob: Blob) => {
            const blob = new Blob([pdfBlob], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
            this.loading = false;
          },
          error: (err) => {
            console.error('PDF fetch error', err);
            this.loading = false;
            this.error = '❌ Failed to fetch updated bill.';
          }
        });
      },
      error: (err) => {
        console.error('Bill generation failed', err);
        this.loading = false;
        this.error = '❌ Failed to regenerate bill with new settings.';
      }
    });
  }
  pay() {
    this.paying = true;
    this.paymentSuccess = false;
    this.paymentError = '';

    setTimeout(() => {
      this.inHouseService.payBill(this.tableId).subscribe({
        next: () => {
          this.paying = false;
          this.paymentSuccess = true;

          setTimeout(() => {
            this.router.navigate(['/tables']);
          }, 1000);
        },
        error: () => {
          this.paying = false;
          this.paymentError = '❌ Payment failed. Please try again.';
        }
      });
    }, 10000); 
  }
}
