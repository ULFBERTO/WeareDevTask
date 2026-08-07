import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, AlertController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoginPage {
  form = { username: '', password: '' };

  constructor(
    private auth: AuthService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) { }

  async onLogin() {
    try {
      await this.auth.login(this.form.username, this.form.password);
      await this.navCtrl.navigateRoot('/app/tasks');
    } catch (err: any) {
      const alert = await this.alertCtrl.create({
        header: 'Credenciales incorrectas',
        message: err?.message,
        buttons: ['OK'],
      });
      await alert.present();
    }
  }
}