import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../core/services/auth/auth';
import { UserProfile } from '../../core/interfaces/user-profile.model';
import { toCanvas } from 'qrcode';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ProfilePage implements OnInit {
  profile: UserProfile | null = null;

  constructor(private auth: AuthService) { }

  async ngOnInit() {
    await this.loadProfileData();
  }

  async ionViewWillEnter() {
    await this.loadProfileData();
  }

  async loadProfileData() {
    try {
      this.profile = (await this.auth.getProfile()) ?? (await this.auth.loadProfile());
    } catch (err: any) {
      if (err?.status === 401) {
        await this.auth.logout();
      }
    }
  }

  async copyCode() {
    if (!this.profile?.parent_code) return;
    try {
      await navigator.clipboard.writeText(this.profile.parent_code);
      alert('Código parent copiado');
    } catch {
      alert('No se pudo copiar (revisa permisos o cópialo a mano)');
    }
  }

  async showQR() {
    if (!this.profile?.parent_code) return;
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    await toCanvas(canvas, `WEREDEV|${this.profile.parent_code}`, { width: 220 });
  }

  async logout() {
    await this.auth.logout();
  }
}