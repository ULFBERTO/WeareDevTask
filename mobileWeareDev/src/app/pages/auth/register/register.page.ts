import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { UserProfile } from '../../../core/interfaces/user-profile.model';
import { ApiService } from '../../../core/services/api/api';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class RegisterPage {
  form = { username: '', password: '', email: '', name: '' };

  constructor(private api: ApiService, private navCtrl: NavController) { }

  async register() {
    const res = await lastValueFrom(
      this.api.post<UserProfile>('/api/auth/register/', {
        username: this.form.username,
        password: this.form.password,
        email: this.form.email,
        name: this.form.name,
      })
    );

    alert(`Tu código familiar: ${res.data.parent_code}`);
    this.navCtrl.navigateRoot('/auth/login');
  }
}