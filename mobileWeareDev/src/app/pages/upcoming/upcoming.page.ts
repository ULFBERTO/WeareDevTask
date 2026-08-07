import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { lastValueFrom } from 'rxjs';
import { Task } from '../../core/interfaces/task.model';
import { ApiService } from '../../core/services/api/api';
import { AuthService } from '../../core/services/auth/auth';

@Component({
  selector: 'app-upcoming',
  templateUrl: './upcoming.page.html',
  styleUrls: ['./upcoming.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UpcomingPage implements OnInit {
  tasks: Task[] = [];

  constructor(private api: ApiService, private auth: AuthService) { }

  async ngOnInit() {
    await this.loadUpcoming();
  }

  async ionViewWillEnter() {
    await this.loadUpcoming();
  }

  async loadUpcoming() {
    try {
      const res = await lastValueFrom(
        this.api.get<Task[]>('/api/tasks/upcoming/', { page: 1, page_size: 50 })
      );
      this.tasks = res.data;
    } catch (err: any) {
      if (err?.status === 401) {
        await this.auth.logout();
      }
    }
  }
}