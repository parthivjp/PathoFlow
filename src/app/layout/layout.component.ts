import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ToastComponent } from '../shared/toast.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [DatePipe, RouterLink, RouterLinkActive, RouterOutlet, ToastComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
  private readonly router = inject(Router);
  protected menuOpen = false;
  protected pageTitle = 'Test Master';
  protected readonly today = new Date();

  constructor() {
    this.updatePageTitle(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.updatePageTitle(event.urlAfterRedirects);
        this.menuOpen = false;
      });
  }

  protected closeMenu(): void {
    this.menuOpen = false;
  }

  protected toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  private updatePageTitle(url: string): void {
    if (url.startsWith('/orders')) {
      this.pageTitle = 'Test Orders';
    } else if (url.startsWith('/results')) {
      this.pageTitle = 'Result Entry';
    } else {
      this.pageTitle = 'Test Master';
    }
  }
}
