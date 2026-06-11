import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserInfo {
    id: number;
    nombre: string;
    puntos_confianza: number;
    whatsapp: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
    private apiUrl = '/api/auth/register'; // El proxy lo redirigirá a tu backend
    private usersApiUrl = '/api/users'

    constructor(private http: HttpClient) { }

    registerUser(userData: any): Observable<any> {
        return this.http.post(this.apiUrl, userData);
    }

    getPublicUser(userId: number): Observable<any> {
        return this.http.get<any>(`${this.usersApiUrl}/${userId}`);
    }

    rateUser(userId: number, isPositive: boolean): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.post<any>(`${this.usersApiUrl}/rate/${userId}`, { isPositive }, { headers });
    }
}