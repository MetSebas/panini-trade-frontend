import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaz para tipar correctamente nuestra planilla
export interface MiEstampa {
    id: number;          // ID de la posesión
    cantidad: number;
    estampa_id: number;
    code: string;        // Ej. "ARG 10"
    imgUrl: string;
    tipo: string;
}

export interface CatalogoEstampa {
    id: number;
    code: string;
    imgUrl: string;
    tipo: string;
}

@Injectable({
    providedIn: 'root'
})
export class PosesionesService {
    private apiUrl = '/api/posesiones';

    constructor(private http: HttpClient) { }

    getCatalogoEstampas(): Observable<CatalogoEstampa[]> {
        // endpoint del catálogo
        return this.http.get<CatalogoEstampa[]>(`http://localhost:3000/api/estampas`);
    }

    getMiPlanilla(): Observable<MiEstampa[]> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get<MiEstampa[]>(`${this.apiUrl}/mi-planilla`, { headers });
    }

    agregarEstampa(estampa_id: number): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });

        console.log(`Agregando la estampa ${estampa_id} con token: ${token}`);
        return this.http.post<any>(`${this.apiUrl}/agregar`, { estampa_id }, { headers });
    }

    quitarEstampa(estampa_id: number): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });

        console.log(`Quitando estampa con token: ${token}`);
        return this.http.delete(`${this.apiUrl}/${estampa_id}`, { headers });
    }

    getPlanillaUsuario(userId: number): Observable<MiEstampa[]> {
        return this.http.get<MiEstampa[]>(`${this.apiUrl}/usuario/${userId}`);
    }
}