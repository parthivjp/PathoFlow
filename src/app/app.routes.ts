import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { TestMasterComponent } from './test-master/test-master.component';
import { TestOrderComponent } from './test-order/test-order.component';
import { ResultEntryComponent } from './result-entry/result-entry.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tests' },
      { path: 'tests', component: TestMasterComponent, title: 'Test Master' },
      { path: 'orders', component: TestOrderComponent, title: 'Test Orders' },
      { path: 'results', component: ResultEntryComponent, title: 'Result Entry' },
      {
        path: 'results/:orderId',
        component: ResultEntryComponent,
        title: 'Result Entry',
      },
      { path: '**', redirectTo: 'tests' },
    ],
  },
];
