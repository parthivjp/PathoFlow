import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-region" aria-live="polite" aria-atomic="false">
      @for (toast of toastService.messages(); track toast.id) {
        <div class="toast" [class.toast-success]="toast.kind === 'success'" [class.toast-error]="toast.kind === 'error'" role="status">
          <span class="toast-mark" aria-hidden="true">{{ toast.kind === 'success' ? '✓' : '!' }}</span>
          <span>{{ toast.message }}</span>
          <button type="button" class="toast-close" aria-label="Dismiss notification" (click)="toastService.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  protected readonly toastService = inject(ToastService);
}
