import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LayoutStateService } from '../../services/layout-state.service';

@Component({
  selector: 'app-asset-management-layout',
  templateUrl: './asset-management-layout.component.html',
  styleUrls: ['./asset-management-layout.component.scss']
})
export class AssetManagementLayoutComponent implements OnInit, OnDestroy {
  hierarchyCollapsed = false;
  private destroy$ = new Subject<void>();

  constructor(private layoutStateService: LayoutStateService) {}

  ngOnInit(): void {
    this.layoutStateService.hierarchyCollapsed$
      .pipe(takeUntil(this.destroy$))
      .subscribe(collapsed => {
        this.hierarchyCollapsed = collapsed;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleHierarchy(): void {
    this.layoutStateService.toggleHierarchy();
  }

  get hierarchyWidth(): string {
    return this.hierarchyCollapsed ? '60px' : '400px';
  }
}