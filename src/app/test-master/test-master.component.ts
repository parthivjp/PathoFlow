import { CurrencyPipe } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PathologyTest } from '../models/pathology.models';
import { PathologyService } from '../services/pathology.service';
import { getApiErrorMessage } from '../shared/api-error-message';
import { LoaderComponent } from '../shared/loader.component';
import { ToastService } from '../shared/toast.service';

const SAMPLE_TYPES = ['Blood', 'Urine', 'Stool', 'Sputum', 'Swab', 'Serum', 'Other'];

@Component({
  selector: 'app-test-master',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, LoaderComponent],
  templateUrl: './test-master.component.html',
  styleUrl: './test-master.component.css',
})
export class TestMasterComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly service = inject(PathologyService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly sampleTypes = SAMPLE_TYPES;
  protected readonly searchControl = this.formBuilder.nonNullable.control('');
  protected readonly testForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
    code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{2,10}$/)]],
    sampleType: ['', Validators.required],
    normalRange: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
  });
  protected readonly tests = signal<PathologyTest[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly submitting = signal(false);

  constructor() {
    afterNextRender(() => window.setTimeout(() => this.loadTests(), 0));
  }

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((searchTerm) => this.loadTests(searchTerm));
  }

  protected loadTests(searchTerm = this.searchControl.value): void {
    this.loading.set(true);
    this.loadError.set('');
    this.service.getTests(searchTerm).subscribe({
      next: (tests) => {
        this.tests.set(tests);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.loadError.set('Tests could not be loaded.');
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }

  protected uppercaseCode(): void {
    const code = this.testForm.controls.code;
    const uppercase = code.value.toUpperCase();
    if (uppercase !== code.value) {
      code.setValue(uppercase, { emitEvent: false });
    }
  }

  protected submitTest(): void {
    if (this.testForm.invalid) {
      this.testForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.service.createTest(this.testForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Test added successfully');
        this.testForm.reset({ name: '', code: '', sampleType: '', normalRange: '', price: 0 });
        this.submitting.set(false);
        this.loadTests();
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.toast.error(getApiErrorMessage(error));
      },
    });
  }
}
