import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { ApiService } from '../../../core/services/api/api';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';


@Component({
  selector: 'app-register-child',
  templateUrl: './register-child.page.html',
  styleUrls: ['./register-child.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class RegisterChildPage {
  form = { username: '', password: '', email: '', name: '', parentCode: '' };

  constructor(private api: ApiService, private navCtrl: NavController) { }

  async registerChild() {
    try {
      await lastValueFrom(
        this.api.post('/api/auth/register/', {
          username: this.form.username,
          password: this.form.password,
          email: this.form.email,
          name: this.form.name,
          is_parent: false,
          parent_code: this.form.parentCode,
        })
      );
      this.navCtrl.navigateRoot('/auth/login');
    } catch (e: any) {
      alert('Revisa el código o los datos');
    }
  }


  async scanCode() {
    const { supported } = await BarcodeScanner.isSupported();
    if (!supported) {
      await BarcodeScanner.installGoogleBarcodeScannerModule();
    }
    const { barcodes } = await BarcodeScanner.scan();
    const code = barcodes[0]?.rawValue ?? '';
    if (code) {
      this.form.parentCode = code.replace('WEREDEV|', '');
    }
  }
}