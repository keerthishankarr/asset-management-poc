import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

import { EventBusService } from './services/event-bus.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Asset Management';
  currentRoute = '';
  breadcrumbs: Array<{ name: string; route?: string }> = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private eventBus: EventBusService
  ) {}

  ngOnInit(): void {
    // Track route changes for breadcrumbs
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.urlAfterRedirects;
      this.updateBreadcrumbs();
    });

    // Emit initialization event
    this.eventBus.emit({
      type: 'ASSET_MFE_INITIALIZED',
      payload: { mfe: 'asset-management' },
      source: 'asset-management',
      timestamp: Date.now()
    });

    console.log('🏗️ Asset Management MFE initialized');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Emit cleanup event
    this.eventBus.emit({
      type: 'ASSET_MFE_DESTROYED',
      payload: { mfe: 'asset-management' },
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  private updateBreadcrumbs(): void {
    const route = this.currentRoute;
    this.breadcrumbs = [];

    // Always start with Assets
    this.breadcrumbs.push({ name: 'Assets', route: '/assets' });

    if (route.includes('/hierarchy')) {
      this.breadcrumbs.push({ name: 'Hierarchy View' });
    } else if (route.includes('/create')) {
      this.breadcrumbs.push({ name: 'Create Asset' });
    } else if (route.includes('/edit')) {
      this.breadcrumbs.push({ name: 'Edit Asset' });
    } else if (route.includes('/detail')) {
      this.breadcrumbs.push({ name: 'Asset Details' });
    } else if (route.includes('/list')) {
      this.breadcrumbs.push({ name: 'Asset List' });
    }
  }

  onBreadcrumbClick(route?: string): void {
    if (route) {
      this.router.navigate([route]);
    }
  }
}