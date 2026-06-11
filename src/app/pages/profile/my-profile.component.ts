import { Component, OnInit, ChangeDetectorRef, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { PosesionesService, MiEstampa, CatalogoEstampa } from '../../services/posesiones.service';
import { PostsService, FeedPost } from '../../services/posts.service';
import { NotifyService } from '../../services/notify.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-my-profile.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss',
})
export class MyProfileComponent implements OnInit {
  planilla: MiEstampa[] = [];
  agregarForm!: FormGroup;

  // Variables para el Buscador
  catalogoCompleto: CatalogoEstampa[] = [];
  estampasFiltradas: CatalogoEstampa[] = [];
  busquedaControl = new FormControl('');
  mostrarDropdown = false;

  // Nuevas variables para Mis Publicaciones
  misPosts: FeedPost[] = [];
  isLoadingPosts: boolean = true;

  // Control para la edición en línea
  editingPostId: number | null = null;
  editDescControl = new FormControl('');

  isLoading: boolean = true;
  feedbackMsg: string = '';

  constructor(
    private fb: FormBuilder,
    private posesionesService: PosesionesService,
    private cdr: ChangeDetectorRef,
    private postsService: PostsService, // Inyectar servicio de posts
    private eRef: ElementRef,
    private notifyService: NotifyService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.agregarForm = this.fb.group({
      estampa_id: [null, [Validators.required, Validators.min(1)]]
    });

    this.cargarCatalogo();
    this.cargarPlanilla();
    this.cargarMisPosts(); // Llamada inicial
  }

  cargarCatalogo() {
    this.posesionesService.getCatalogoEstampas().subscribe(data => {
      this.catalogoCompleto = data;
      this.estampasFiltradas = data; // Inicialmente mostramos todas
      this.cdr.detectChanges();
    });
  }

  cargarPlanilla() {

    this.isLoading = true;
    this.posesionesService.getMiPlanilla().subscribe({
      next: (data) => {
        this.planilla = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar la planilla', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  filtrarEstampas(termino: string) {
    const lowerTerm = termino.toLowerCase();
    this.estampasFiltradas = this.catalogoCompleto.filter(e =>
      e.code.toLowerCase().includes(lowerTerm)
    );
    this.cdr.detectChanges();
  }

  seleccionarEstampa(estampa: CatalogoEstampa) {
    // 1. Asignamos el ID al formulario oculto
    this.agregarForm.patchValue({ estampa_id: estampa.id });
    // 2. Mostramos el código visualmente en el input (sin disparar el valueChanges)
    this.busquedaControl.setValue(estampa.code, { emitEvent: false });
    // 3. Cerramos el dropdown
    this.mostrarDropdown = false;
    this.cdr.detectChanges();
  }

  cargarMisPosts() {
    this.isLoadingPosts = true;
    this.postsService.getMisPosts().subscribe({
      next: (data) => {
        this.misPosts = data;
        this.isLoadingPosts = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar mis posts', err);
        this.isLoadingPosts = false;
        this.cdr.detectChanges();
      }
    });
  }

  iniciarEdicion(post: FeedPost) {
    this.editingPostId = post.post_id;
    this.editDescControl.setValue(post.descripcion || '');
  }

  cancelarEdicion() {
    this.editingPostId = null;
    this.editDescControl.setValue('');
    this.cdr.detectChanges();
  }

  guardarDescripcion(post: FeedPost) {
    const nuevaDesc = this.editDescControl.value;
    this.postsService.updatePost(post.post_id, { descripcion: nuevaDesc || '' }).subscribe({
      next: () => {
        post.descripcion = nuevaDesc; // Actualiza la UI localmente
        this.cancelarEdicion();
      },
      error: (err) => console.error('Error al actualizar descripción', err)
    });
  }

  cambiarEstado(post: FeedPost, nuevoEstado: 'activo' | 'completado') {
    this.postsService.updatePost(post.post_id, { estado: nuevoEstado }).subscribe({
      next: () => {
        post.estado = nuevoEstado;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cambiar estado', err)
    });

  }

  eliminarPost(postId: number) {
    if (confirm('¿Estás seguro de que deseas eliminar esta publicación? Esta acción no se puede deshacer.')) {
      this.postsService.deletePost(postId).subscribe({
        next: () => {
          // Filtrar el post eliminado de la lista actual sin recargar todo
          this.misPosts = this.misPosts.filter(p => p.post_id !== postId);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error al eliminar post', err)
      });
    }
  }

  onAgregarEstampa() {
    if (this.agregarForm.invalid) return;

    const estampaId = this.agregarForm.value.estampa_id;

    this.posesionesService.agregarEstampa(estampaId).subscribe({
      next: (res) => {
        this.feedbackMsg = '¡Estampa agregada a tu colección!';

        // Resetear formularios
        this.agregarForm.reset();
        this.busquedaControl.setValue('', { emitEvent: false });

        this.cargarPlanilla();
        setTimeout(() => this.feedbackMsg = '', 3000);
      },
      error: (err) => {
        console.error('Error al agregar', err);
        this.feedbackMsg = 'Hubo un error al registrar la estampa.';
        this.cdr.detectChanges();
      }
    });
  }

  quitar(estampa: any) {
    // Opcional: Validar si necesitas pasar estampa.id o estampa.estampa_id
    console.log('Estampa a quitar:', estampa);
    const idAQuitar = estampa.estampa_id;

    this.posesionesService.quitarEstampa(idAQuitar).subscribe({
      next: (res: any) => {

        // Actualización visual inmediata
        if (estampa.cantidad > 1) {
          // Si tiene varias, solo le bajamos el numerito en la vista
          estampa.cantidad--;
          this.notifyService.show('Se redujo la cantidad.', 'success');
          this.cdr.detectChanges();
        } else {
          // Si solo tenía una, filtramos el arreglo para que desaparezca la tarjeta entera
          this.planilla = this.planilla.filter((e: any) => e.estampa_id !== idAQuitar);
          this.notifyService.show('Estampa eliminada de tu planilla.', 'info');
          this.cdr.detectChanges();
        }

      },
      error: (err) => {
        console.error('Error al quitar estampa', err);
        this.notifyService.show('No se pudo quitar la estampa.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  // Cierra el menú desplegable si haces clic en otra parte de la pantalla
  @HostListener('document:click', ['$event'])
  clickFueraDelBuscador(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.mostrarDropdown = false;
    }
  }

}
