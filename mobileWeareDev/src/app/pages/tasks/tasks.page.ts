import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ModalController } from '@ionic/angular';
import { lastValueFrom } from 'rxjs';
import { Task, TaskStatus } from '../../core/interfaces/task.model';
import { Child, UserProfile } from '../../core/interfaces/user-profile.model';
import { ApiService } from '../../core/services/api/api';
import { AuthService } from '../../core/services/auth/auth';
import { TaskFormComponent } from './task-form/task-form.component';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TasksPage implements OnInit {
  tasks: Task[] = [];
  profile: UserProfile | null = null;
  children: Child[] = [];

  statusFilter: '' | TaskStatus = '';
  showFamily = false;

  page = 1;
  pageSize = 20;
  pageNext: number | null = null;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
  ) { }

  async ngOnInit() {
    await this.initData();
  }

  async ionViewWillEnter() {
    await this.initData();
  }

  async initData() {
    try {
      this.profile = (await this.auth.getProfile()) ?? (await this.auth.loadProfile());
      if (this.profile && this.profile.is_parent) {
        const res = await lastValueFrom(
          this.api.get<Child[]>('/api/auth/children/', { page: 1, page_size: 100 })
        );
        this.children = res.data;
      }
      this.reload();
    } catch (err: any) {
      if (err?.status === 401) {
        await this.auth.logout();
      }
    }
  }

  loadTasks() {
    const profile = this.profile;
    if (!profile) return;
    const params: Record<string, any> = { page: this.page, page_size: this.pageSize };
    if (this.statusFilter) params['status'] = this.statusFilter;

    if (this.showFamily && profile.is_parent) {
      params['family'] = 1;
    } else {
      params['assigned_to'] = profile.id;
    }

    this.api.get<Task[]>('/api/tasks/', params).subscribe({
      next: (res) => {
        this.tasks = res.data;
        this.pageNext = res.pagination?.pageNext ?? null;
      },
      error: async (err) => {
        if (err?.status === 401) {
          await this.auth.logout();
        }
      },
    });
  }

  reload() {
    this.page = 1;
    this.loadTasks();
  }

  loadMore() {
    if (this.pageNext == null) return;
    this.page = this.pageNext;
    this.loadTasks();
  }

  async changeStatus(task: Task) {
    const next: TaskStatus = task.status === 'completada' ? 'pendiente' : 'completada';
    await lastValueFrom(this.api.patch(`/api/tasks/${task.id}/`, { status: next }));
    this.reload();
  }

  async deleteTask(event: Event, task: Task) {
    event.stopPropagation();
    await this.onDelete(task);
  }

  async onDelete(task: Task) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar tarea',
      message: `¿Eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            await lastValueFrom(this.api.delete(`/api/tasks/${task.id}/`));
            this.reload();
          },
        },
      ],
    });
    await alert.present();
  }

  async openForm(task?: Task) {
    if (!this.profile) return;
    const modal = await this.modalCtrl.create({
      component: TaskFormComponent,
      componentProps: { task: task ?? null, myId: this.profile.id, children: this.children },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data === 'saved') this.reload();
  }
}
