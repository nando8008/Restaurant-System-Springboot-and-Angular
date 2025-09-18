import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../service/payment.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckoutService } from '../service/checkout.service';

declare const bootstrap: any;

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css'],
  imports: [CommonModule,FormsModule]
})
export class PaymentComponent implements OnInit {
  showModal = false;
  countdown = 5;
  timer: any;
  errorMessage: string = '';
  

  constructor(
    private router: Router,
    private paymentService: PaymentService,
    private checkoutService: CheckoutService
  ) {}

  ngOnInit(): void {
    this.onLoadingComplete();
  }

  onLoadingComplete() {
    const token = localStorage.getItem('jwt')!;
    const payload = JSON.parse(atob(token.split('.')[1]));
    const sessionId = payload.userId;

    this.paymentService.placeOrder(sessionId).subscribe({
      next: (response) => {
        const orderId = response.orderId;

        this.checkoutService.submitLocationForOrder(orderId).subscribe({
          next: () => console.log('📦 Location saved'),
          error: (err) => console.error('❌ Failed to save location', err)
        });

        this.checkoutService.clearLocation();
        setTimeout(() => {
          const modalElement = document.getElementById('successModal');
          if (modalElement) {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
          }

          this.countdown = 4;
          this.timer = setInterval(() => {
            this.countdown--;
            if (this.countdown === 0) {
              clearInterval(this.timer);
              const modal = bootstrap.Modal.getInstance(document.getElementById('successModal'));
              modal.hide();
              this.router.navigate(['/home']);
            }
          }, 1000);
        }, 10000); 
      },
      error: (err) => {
        console.error('Error placing order:', err);
        this.errorMessage = err.error?.message || 'Unknown error';

        const errorModal = document.getElementById('errorModal');
        if (errorModal) {
          const modal = new bootstrap.Modal(errorModal);
          modal.show();
        }

        errorModal?.addEventListener('hidden.bs.modal', () => {
          this.router.navigate(['/']);
        }, { once: true });
      }
    });
  }
}
