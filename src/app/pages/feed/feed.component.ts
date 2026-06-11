import { Component, OnInit, ChangeDetectorRef, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { PostsService } from '../../services/posts.service';
import { PosesionesService, CatalogoEstampa } from '../../services/posesiones.service';
import { NotifyService } from '../../services/notify.service';
import { AuthService } from '../../services/auth.service';

export interface FeedPost {
  post_id: number;
  post_tipo: 'busco' | 'ofrezco';
  descripcion: string | null;
  created_at: string;
  user_id: number;
  user_nombre: string;
  whatsapp: string;
  puntos_confianza: number;
  code: string;
  imgUrl: string;
}

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule], // Agregamos ReactiveFormsModule
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss'
})
export class FeedComponent implements OnInit {
  posts: FeedPost[] = [];
  isLoading: boolean = true;
  error: string = '';

  // Variables del formulario de creación
  postForm!: FormGroup;
  catalogoCompleto: CatalogoEstampa[] = [];
  estampasFiltradas: CatalogoEstampa[] = [];
  busquedaControl = new FormControl('');
  mostrarDropdown = false;
  isSubmitting = false;
  feedbackMsg = '';

  constructor(
    private postsService: PostsService,
    private posesionesService: PosesionesService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private eRef: ElementRef,
    private notifyService: NotifyService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // Inicializar formulario
    this.postForm = this.fb.group({
      estampa_id: [null, Validators.required],
      tipo: ['ofrezco', Validators.required],
      descripcion: ['']
    });

    this.cargarCatalogo();
    this.loadFeed();

    // Escuchar el buscador
    this.busquedaControl.valueChanges.subscribe(termino => {
      this.filtrarEstampas(termino || '');
      this.mostrarDropdown = true;
      if (!termino) {
        this.postForm.patchValue({ estampa_id: null });
      }
    });
  }

  cargarCatalogo() {
    this.posesionesService.getCatalogoEstampas().subscribe(data => {
      this.catalogoCompleto = data;
      this.estampasFiltradas = data;
    });
  }

  filtrarEstampas(termino: string) {
    const lowerTerm = termino.toLowerCase();
    this.estampasFiltradas = this.catalogoCompleto.filter(e =>
      e.code.toLowerCase().includes(lowerTerm)
    );
  }

  seleccionarEstampa(estampa: CatalogoEstampa) {
    this.postForm.patchValue({ estampa_id: estampa.id });
    this.busquedaControl.setValue(estampa.code, { emitEvent: false });
    this.mostrarDropdown = false;
  }

  // Cierra el dropdown al hacer clic fuera
  @HostListener('document:click', ['$event'])
  clickFuera(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.mostrarDropdown = false;
    }
  }

  crearPublicacion() {

    if (!this.authService.isLoggedIn()) {

      // Lanzamos la notificación de error
      this.notifyService.show(
        '¡Atención! Debes iniciar sesión para poder publicar en el mercado.',
        'error'
      );
      this.cdr.detectChanges();

      return; // Detiene por completo la ejecución de la función
    }
    if (this.postForm.invalid) return;

    this.isSubmitting = true;
    this.postsService.createPost(this.postForm.value).subscribe({
      next: (res) => {
        this.feedbackMsg = '¡Publicación creada con éxito!';

        // Resetear formulario
        this.postForm.reset({ tipo: 'ofrezco', descripcion: '' });
        this.busquedaControl.setValue('', { emitEvent: false });
        this.isSubmitting = false;

        // Recargar el feed para ver el nuevo post
        this.loadFeed();

        setTimeout(() => this.feedbackMsg = '', 3000);
      },
      error: (err) => {
        console.error('Error al crear publicación', err);
        this.feedbackMsg = 'Hubo un error al publicar.';
        this.isSubmitting = false;
      }
    });
  }

  loadFeed() {
    this.isLoading = true;
    this.postsService.getFeed().subscribe({
      next: (data: any) => {
        this.posts = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar el feed', err);
        this.error = 'No se pudo cargar el mercado en este momento. Intenta más tarde.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}