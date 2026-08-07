import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { lastValueFrom } from 'rxjs';
import { ApiService } from '../../../core/services/api/api';
import { Task, TaskStatus } from '../../../core/interfaces/task.model';
import { Child } from '../../../core/interfaces/user-profile.model';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
})
export class TaskFormComponent implements OnInit {
  @Input() task: Task | null = null;
  @Input() myId!: number;
  @Input() children: Child[] = [];

  form = {
    title: '',
    description: '',
    status: 'pendiente' as TaskStatus,
    due_date: '',
    assigned_to: 0,
  };

  constructor(private api: ApiService, private modalCtrl: ModalController) { }

  ngOnInit() {
    this.form.assigned_to = this.myId;
    if (this.task) {
      this.form.title = this.task.title;
      this.form.description = this.task.description ?? '';
      this.form.status = this.task.status;
      this.form.due_date = this.task.due_date.slice(0, 10);
      this.form.assigned_to = this.task.assigned_to ?? this.myId;
    }
  }

  async save() {
    const payload = {
      title: this.form.title,
      description: this.form.description,
      status: this.form.status,
      due_date: `${this.form.due_date}T00:00:00`,
      assigned_to: this.form.assigned_to,
    };
    if (this.task) {
      await lastValueFrom(this.api.put(`/api/tasks/${this.task.id}/`, payload));
    } else {
      await lastValueFrom(this.api.post('/api/tasks/', payload));
    }
    this.modalCtrl.dismiss('saved');
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}