import { CurrencyPipe, DatePipe } from '@angular/common';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PathologyTest, TestOrder } from '../models/pathology.models';
import { PathologyService } from '../services/pathology.service';
import { getApiErrorMessage } from '../shared/api-error-message';
import { LoaderComponent } from '../shared/loader.component';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-test-order',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, LoaderComponent],
  templateUrl: './test-order.component.html',
  styleUrl: './test-order.component.css',
})
export class TestOrderComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly service = inject(PathologyService);
  private readonly toast = inject(ToastService);
  protected readonly orderForm = this.formBuilder.nonNullable.group({
    patientName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100), Validators.pattern(/\S/)]],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    testId: ['', Validators.required],
    orderDate: [this.localToday(), Validators.required],
  });
  protected readonly filterControl = this.formBuilder.nonNullable.control('');
  protected readonly tests = signal<PathologyTest[]>([]);
  protected readonly orders = signal<TestOrder[]>([]);
  protected readonly loadingTests = signal(true);
  protected readonly loadingOrders = signal(true);
  protected readonly testsLoadError = signal('');
  protected readonly ordersLoadError = signal('');
  protected readonly submitting = signal(false);
  protected readonly lastCreatedOrderNumber = signal('');

  constructor() {
    afterNextRender(() => {
      window.setTimeout(() => {
        this.loadTests();
        this.loadOrders();
      }, 0);
    });
  }

  protected get pendingCount(): number {
    return this.orders().filter((order) => order.status === 'PENDING').length;
  }

  protected get completedCount(): number {
    return this.orders().filter((order) => order.status === 'COMPLETED').length;
  }

  protected get filteredOrders(): TestOrder[] {
    const filter = this.filterControl.value.trim().toLowerCase();
    if (!filter) {
      return this.orders();
    }

    return this.orders().filter(
      (order) =>
        order.patientName.toLowerCase().includes(filter) ||
        order.orderNumber.toLowerCase().includes(filter),
    );
  }

  protected loadTests(): void {
    this.loadingTests.set(true);
    this.testsLoadError.set('');
    this.service.getTests().subscribe({
      next: (tests) => {
        this.tests.set(tests);
        this.loadingTests.set(false);
      },
      error: (error: unknown) => {
        this.loadingTests.set(false);
        this.testsLoadError.set('Tests could not be loaded.');
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }

  protected loadOrders(): void {
    this.loadingOrders.set(true);
    this.ordersLoadError.set('');
    this.service.getTodayOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loadingOrders.set(false);
      },
      error: (error: unknown) => {
        this.loadingOrders.set(false);
        this.ordersLoadError.set("Today's orders could not be loaded.");
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }

  protected submitOrder(): void {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      return;
    }

    const formValue = this.orderForm.getRawValue();
    this.submitting.set(true);
    this.service
      .createOrder({
        patientName: formValue.patientName.trim(),
        phone: formValue.phone.trim(),
        testId: Number(formValue.testId),
        orderDate: formValue.orderDate,
      })
      .subscribe({
        next: (order) => {
          this.lastCreatedOrderNumber.set(order.orderNumber);
          this.toast.success('Order created');
          this.orderForm.reset({
            patientName: '',
            phone: '',
            testId: '',
            orderDate: this.localToday(),
          });
          this.submitting.set(false);
          this.loadOrders();
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.toast.error(getApiErrorMessage(error));
        },
      });
  }

  protected clearFilter(): void {
    this.filterControl.setValue('');
  }

  private localToday(): string {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  }
}
