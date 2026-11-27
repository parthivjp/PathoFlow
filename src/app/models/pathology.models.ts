export type TestOrderStatus = 'PENDING' | 'COMPLETED';

export interface PathologyTest {
  id: number;
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number;
}

export interface TestOrder {
  id: number;
  orderNumber: string;
  patientName: string;
  phone: string;
  test: PathologyTest;
  orderDate: string;
  status: TestOrderStatus;
}

export interface TestResult {
  id: number;
  orderId: number;
  resultValue: string;
  technicianNotes: string;
  status: TestOrderStatus;
  completedAt: string;
}

export interface CreateTestRequest {
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number;
}

export interface CreateOrderRequest {
  patientName: string;
  phone: string;
  testId: number;
  orderDate: string;
}

export interface CreateResultRequest {
  resultValue: string;
  technicianNotes: string;
}
