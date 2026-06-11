import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
    currentUser = signal<{ nombre: string } | null>(null);
    private apiUrl = 'api/auth/login';
    private isBrowser: boolean;

    constructor(
        private http: HttpClient,
        @Inject(PLATFORM_ID) private platformId: Object
    ) {
        // Evaluamos si estamos en el navegador
        this.isBrowser = isPlatformBrowser(this.platformId);

        // Al cargar la app, revisamos si ya hay un usuario en el localStorage (Solo en el cliente)
        if (this.isBrowser) {
            const savedUser = localStorage.getItem('user');
            const token = localStorage.getItem('token');

            if (savedUser && token) {
                try {
                    const userObj = JSON.parse(savedUser);
                    this.currentUser.set({ nombre: userObj.nombre || userObj });
                } catch (e) {
                    // Por si acaso era un string simple y no un JSON
                    this.currentUser.set({ nombre: savedUser });
                }
            }
        }
    }

    // Llama a esto cuando el login sea exitoso de forma manual si es necesario
    setLoginData(nombre: string, token: string) {
        if (this.isBrowser) {
            localStorage.setItem('token', token);
            localStorage.setItem('user', nombre);
        }
        this.currentUser.set({ nombre }); // El signal se puede actualizar siempre
    }

    login(credentials: any): Observable<any> {
        return this.http.post(this.apiUrl, credentials).pipe(
            tap((res: any) => {
                // Si el backend nos da un token, lo guardamos (Solo en el cliente)
                if (res.token && this.isBrowser) {
                    localStorage.setItem('token', res.token);
                    localStorage.setItem('user', res.nombre);
                    this.currentUser.set({ nombre: res.nombre || res.user });
                }
            })
        );
    }

    logout() {
        if (this.isBrowser) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.clear();
        }
        this.currentUser.set(null); // Limpia el estado global
    }

    isLoggedIn(): boolean {
        return !!this.currentUser();
    }
}