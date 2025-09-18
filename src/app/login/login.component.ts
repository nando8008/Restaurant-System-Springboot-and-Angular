import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LoginService } from '../service/login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule]
})
export class LoginComponent {
  isLoginMode = true;
  authForm!: FormGroup;
  loading = false;
  error = '';

  constructor(
    private loginService: LoginService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  toggleMode(mode: boolean) {
    this.isLoginMode = mode;
    this.initForm();
  }

  initForm() {
    this.authForm = this.isLoginMode
      ? this.fb.group({
          username: ['', Validators.required],
          password: ['', Validators.required]
        })
      : this.fb.group(
          {
            name: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            phone: ['', Validators.required],
            password: ['', Validators.required],
            confirmPassword: ['', Validators.required]
          },
          { validators: this.passwordMatchValidator }
        );
  }

  passwordMatchValidator(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  onSubmit() {
    this.loading = true;
    this.error = '';

    if (this.authForm.invalid) {
      this.loading = false;
      return;
    }

    if (this.isLoginMode) {
      const { username, password } = this.authForm.value;
      this.loginService.login(username, password).subscribe({
        next: (res) => {
          const token = res.token;
          const payload = JSON.parse(atob(token.split('.')[1]));

          localStorage.setItem('jwt', token);
          localStorage.setItem('role', payload.role);
          localStorage.setItem('loggedIn', 'true');

          if (
            payload.role === 'ADMIN' ||
            payload.role === 'MANAGER' ||
            payload.role === 'WAITER'
          ) {
            this.router.navigate(['/tables']);
          } else if (payload.role === 'CHEF') {
            this.router.navigate(['/kitchen']);
          } else {
            this.router.navigate(['/home']);
          }

          this.loading = false;
        },
        error: () => {
          this.error = '❌ Invalid username or password.';
          this.loading = false;
        }
      });
    } else {
      const { name, email, phone, password } = this.authForm.value;
      this.loginService.register({ name, email, phone, password }).subscribe({
        next: () => {
          alert('✅ Registration successful! Please login.');
          this.toggleMode(true);
          this.loading = false;
        },
        error: () => {
          this.error = '❌ Registration failed. Try again.';
          this.loading = false;
        }
      });
    }
  }
}
