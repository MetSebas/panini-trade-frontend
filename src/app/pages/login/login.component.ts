import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login.component',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {

  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onLogin() {
    if (this.loginForm.valid) {
      console.log('Formulario de login válido:', this.loginForm.value);

      this.authService.login(this.loginForm.value).subscribe({
        next: (res: any) => {
          console.log(res);
          this.authService.setLoginData(res.nombre, res.token);
          this.router.navigate(['/feed']);
        },
        error: (err) => {
          // 1. Imprime el error completo en la consola para espiar qué trae
          console.error('Error completo del servidor:', err);

          this.errorMessage = err.error?.error || err.message || 'Credenciales inválidas o error de conexión';
          this.cdr.detectChanges();
        }
      });
    }
  }
}
