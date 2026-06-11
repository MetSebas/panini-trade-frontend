import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UsersService } from '../../services/users.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-registration.component',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-registration.component.html',
  styleUrl: './user-registration.component.scss',
})
export class UserRegistrationComponent implements OnInit {
  registerForm!: FormGroup;
  message: string = '';
  isError: boolean = false;

  constructor(private fb: FormBuilder, private usersService: UsersService) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      codigoPais: ['52', [Validators.required]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {

      const formValues = this.registerForm.value;
      const whatsappUrl = `https://wa.me/${formValues.codigoPais}${formValues.telefono}`;

      const payload = {
        nombre: formValues.nombre,
        email: formValues.email,
        password: formValues.password,
        whatsapp: whatsappUrl
      };

      this.usersService.registerUser(payload).subscribe({
        next: (res) => {
          this.message = 'Usuario registrado con éxito';
          this.isError = false;
          this.registerForm.reset();
        },
        error: (err) => {
          this.message = err.error.message || 'Error al registrar usuario';
          this.isError = true;
        }
      });
    }
  }
}
