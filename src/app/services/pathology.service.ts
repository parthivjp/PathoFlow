import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateOrderRequest,
  CreateResultRequest,
  CreateTestRequest,
  PathologyTest,
  TestOrder,
  TestResult,
} from '../models/pathology.models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PathologyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;

  getTests(searchTerm = ''): Observable<PathologyTest[]> {
    const search = searchTerm.trim();
    const params = search ? new HttpParams().set('name', search) : undefined;

    return this.http.get<PathologyTest[]>(`${this.apiUrl}/tests`, { params });
  }

  createTest(test: CreateTestRequest): Observable<PathologyTest> {
    return this.http.post<PathologyTest>(`${this.apiUrl}/tests`, test);
  }

  getTodayOrders(): Observable<TestOrder[]> {
    return this.http.get<TestOrder[]>(`${this.apiUrl}/orders/today`);
  }

  createOrder(order: CreateOrderRequest): Observable<TestOrder> {
    return this.http.post<TestOrder>(`${this.apiUrl}/orders`, order);
  }

  getOrder(orderId: string | number): Observable<TestOrder> {
    return this.http.get<TestOrder>(
      `${this.apiUrl}/orders/${encodeURIComponent(String(orderId))}`,
    );
  }

  getResult(orderId: string | number): Observable<TestResult> {
    return this.http.get<TestResult>(
      `${this.apiUrl}/orders/${encodeURIComponent(String(orderId))}/result`,
    );
  }

  createResult(
    orderId: string | number,
    result: CreateResultRequest,
  ): Observable<TestResult> {
    return this.http.post<TestResult>(
      `${this.apiUrl}/orders/${encodeURIComponent(String(orderId))}/result`,
      result,
    );
  }
}
