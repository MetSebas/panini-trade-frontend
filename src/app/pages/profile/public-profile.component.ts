import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UsersService, UserInfo } from '../../services/users.service';
import { PosesionesService, MiEstampa } from '../../services/posesiones.service';
import { PostsService, FeedPost } from '../../services/posts.service';
import { NotifyService } from '../../services/notify.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-public-profile.component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './public-profile.component.html',
  styleUrl: './public-profile.component.scss',
})
export class PublicProfileComponent implements OnInit {
  userId!: number;
  planilla: MiEstampa[] = [];
  posts: FeedPost[] = [];
  userInfo: any = null;
  isLoading: boolean = true;
  hasRated: boolean = false;


  constructor(
    private route: ActivatedRoute,
    private usersService: UsersService,
    private posesionesService: PosesionesService,
    private postsService: PostsService,
    private cdr: ChangeDetectorRef,
    private notifyService: NotifyService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // Usamos subscribe por si el usuario navega de un perfil a otro directamente
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.userId = Number(idParam);
        this.cargarDatosPerfil();
      }
    });
  }

  cargarDatosPerfil() {
    this.isLoading = true;

    // 1. Cargar Info del Usuario
    this.usersService.getPublicUser(this.userId).subscribe(user => {
      this.userInfo = Array.isArray(user) ? user[0] : user;
    });

    // 2. Cargar Planilla
    this.posesionesService.getPlanillaUsuario(this.userId).subscribe(data => {
      this.planilla = data;
    });

    // 3. Cargar Posts Activos
    this.postsService.getPostsUsuario(this.userId).subscribe(data => {
      // Filtramos solo los activos por seguridad, aunque el backend debería hacerlo
      this.posts = data.filter(p => p.estado === 'activo');
      this.isLoading = false;
      this.cdr.detectChanges();
    });

  }

  dejarResena(isPositive: boolean) {

    if (!this.authService.isLoggedIn()) {

      // Lanzamos la notificación de error
      this.notifyService.show(
        '¡Atención! Debes iniciar sesión para poder reseñar a un usuario.',
        'error'
      );
      this.cdr.detectChanges();

      return; // Detiene por completo la ejecución de la función
    }

    if (this.hasRated) return;

    this.usersService.rateUser(this.userId, isPositive).subscribe({
      next: () => {
        this.hasRated = true;
        // Actualizamos visualmente los puntos sin recargar la página
        if (isPositive) {
          this.userInfo.puntos_confianza += 1;
        } else {
          this.userInfo.puntos_confianza -= 1;
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al enviar reseña', err)
    });

  }
}
