import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { AuthGuard } from './guards/auth.guard-guard';
import { FeedComponent } from './pages/feed/feed.component';
import { UserRegistrationComponent } from './pages/user-registration/user-registration.component';
import { LoginComponent } from './pages/login/login.component';
import { MyProfileComponent } from './pages/profile/my-profile.component';
import { AboutComponent } from './pages/about/about.component';
import { PublicProfileComponent } from './pages/profile/public-profile.component';

export const routes: Routes = [
    { path: '', redirectTo: '/feed', pathMatch: 'full' },

    { path: 'feed', component: FeedComponent }, // NOTA PERSONAL: debo quitar el verifyToken() del backend al pedir la feed
    { path: 'register', component: UserRegistrationComponent },
    { path: 'login', component: LoginComponent },
    { path: 'my-profile', component: MyProfileComponent, canActivate: [AuthGuard] }, // para gestionar la planilla
    { path: 'about', component: AboutComponent },
    { path: 'public-profile/:id', component: PublicProfileComponent},

    { path: '**', redirectTo: '/feed' }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
