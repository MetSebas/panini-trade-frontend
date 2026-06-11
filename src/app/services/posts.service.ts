import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FeedPost {
    post_id: number;
    post_tipo: 'busco' | 'ofrezco';
    descripcion: string | null;
    estado: 'activo' | 'completado';
    created_at: Date;
    user_id: number;
    user_nombre: string;
    whatsapp: string;
    puntos_confianza: number,
    code: string,
    imgUrl: string
}

@Injectable({ providedIn: 'root' })
export class PostsService {
    private apiUrl = '/api/posts'; // El proxy lo redirigirá a tu backend

    constructor(private http: HttpClient) { }

    getFeed(): Observable<FeedPost[]> {
        return this.http.get<FeedPost[]>(this.apiUrl);
    }

    createPost(postData: { estampa_id: number, tipo: 'busco' | 'ofrezco', descripcion: string }): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.post<any>(this.apiUrl, postData, { headers });
    }

    getMisPosts(): Observable<FeedPost[]> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get<FeedPost[]>(`${this.apiUrl}/mis-posts`, { headers }); // Endpoint protegido
    }

    updatePost(id: number, data: { descripcion?: string, estado?: 'activo' | 'completado' }): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.put(`${this.apiUrl}/${id}`, data, { headers });
    }

    deletePost(id: number): Observable<any> {
        const token = localStorage.getItem('token');
        if (!token || token === '') {
            throw new Error('No se encontró el token de autenticación');
        }
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.delete(`${this.apiUrl}/${id}`, { headers });
    }

    getPostsUsuario(userId: number): Observable<FeedPost[]> {
        return this.http.get<FeedPost[]>(`${this.apiUrl}/usuario/${userId}`);
    }
}