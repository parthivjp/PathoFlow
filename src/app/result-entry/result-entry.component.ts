import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TestOrder, TestResult } from '../models/pathology.models';
import { PathologyService } from '../services/pathology.service';
import { getApiErrorMessage, isNotFoundError } from '../shared/api-error-message';
import { LoaderComponent } from '../shared/loader.component';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-result-entry',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, RouterLink, LoaderComponent],
  templateUrl: './result-entry.component.html',
  styleUrl: './result-entry.component.css',
})
export class ResultEntryComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(PathologyService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly resultForm = this.formBuilder.nonNullable.group({
    resultValue: ['', [Validators.required, Validators.maxLength(200), Validators.pattern(/\S/)]],
    technicianNotes: ['', Validators.maxLength(500)],
  });
  protected readonly pendingOrders = signal<TestOrder[]>([]);
  protected readonly selectedOrder = signal<TestOrder | null>(null);
  protected readonly completedResult = signal<TestResult | null>(null);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);
  protected readonly errorState = signal('');

  constructor() {
      afterNextRender(() => {
        window.setTimeout(() => {
          this.route.paramMap
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((params) => {
              const orderId = params.get('orderId');
              if (orderId) {
                this.loadSelectedOrder(orderId);
              } else {
                this.loadPendingOrders();
              }
            });
        }, 0);
      });
  }

  protected submitResult(): void {
    const order = this.selectedOrder();
    if (this.resultForm.invalid || !order) {
      this.resultForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.service
      .createResult(order.id, this.resultForm.getRawValue())
      .subscribe({
        next: (result) => {
          this.completedResult.set(result);
          this.selectedOrder.set({ ...order, status: 'COMPLETED' });
          this.submitting.set(false);
          this.toast.success('Result saved and order marked completed');
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.toast.error(getApiErrorMessage(error));
        },
      });
  }

  protected printReport(): void {
    window.print();
  }

  private loadPendingOrders(): void {
    this.loading.set(true);
    this.selectedOrder.set(null);
    this.completedResult.set(null);
    this.errorState.set('');
    this.service.getTodayOrders().subscribe({
      next: (orders) => {
        this.pendingOrders.set(orders.filter((order) => order.status === 'PENDING'));
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorState.set("Today's pending orders could not be loaded.");
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }

  private loadSelectedOrder(orderId: string): void {
    this.loading.set(true);
    this.selectedOrder.set(null);
    this.completedResult.set(null);
    this.errorState.set('');
    this.service.getTodayOrders().subscribe({
      next: (orders) => {
        const order = orders.find((item) => String(item.id) === orderId);
        if (!order) {
          this.loading.set(false);
          this.errorState.set('This order is not available in today’s order list.');
          this.toast.error('Order not found in today’s orders');
          return;
        }

        this.selectedOrder.set(order);
        this.service.getResult(orderId).subscribe({
          next: (result) => {
            this.completedResult.set(result);
            this.loading.set(false);
          },
          error: (error: unknown) => {
            this.loading.set(false);
            if (isNotFoundError(error) && order.status === 'PENDING') {
              this.resultForm.reset({ resultValue: '', technicianNotes: '' });
              return;
            }

            if (error instanceof HttpErrorResponse && error.status === 404) {
              this.errorState.set('The completed result could not be found.');
              this.toast.error('Completed result could not be found');
              return;
            }

            this.errorState.set('The result could not be loaded.');
            this.toast.error(getApiErrorMessage(error));
          },
        });
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorState.set('The order could not be loaded.');
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }
}
