import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { NotifyService } from './services/notify.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('panini-trade-frontend');

  // Inyección de servicios
  authService = inject(AuthService);
  private router = inject(Router);
  public notify = inject(NotifyService);

  // Útil para cambiar el menú si el usuario está logueado
  isLoggedIn: boolean = false;

  constructor() {
    // Verificar si hay un token en el localStorage al iniciar
    this.isLoggedIn = !!localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
    this.isLoggedIn = false;
    // Redirigir al login
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
