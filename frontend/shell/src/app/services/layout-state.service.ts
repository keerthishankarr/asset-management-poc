import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Asset } from './asset.service';

@Injectable({
  providedIn: 'root'
})
export class LayoutStateService {
  private hierarchyCollapsedSubject = new BehaviorSubject<boolean>(false);
  private selectedAssetSubject = new BehaviorSubject<Asset | null>(null);
  private hierarchyFilterSubject = new BehaviorSubject<string>('');
  private hierarchyNodeFilterSubject = new BehaviorSubject<Asset | null>(null);

  // Observable streams
  hierarchyCollapsed$ = this.hierarchyCollapsedSubject.asObservable();
  selectedAsset$ = this.selectedAssetSubject.asObservable();
  hierarchyFilter$ = this.hierarchyFilterSubject.asObservable();
  hierarchyNodeFilter$ = this.hierarchyNodeFilterSubject.asObservable();

  constructor() {
    // Load initial state from localStorage if available
    const savedCollapsedState = localStorage.getItem('hierarchy-collapsed');
    if (savedCollapsedState !== null) {
      this.hierarchyCollapsedSubject.next(JSON.parse(savedCollapsedState));
    }
  }

  // Hierarchy collapse/expand methods
  toggleHierarchy(): void {
    const currentState = this.hierarchyCollapsedSubject.value;
    const newState = !currentState;
    this.hierarchyCollapsedSubject.next(newState);
    
    // Persist state to localStorage
    localStorage.setItem('hierarchy-collapsed', JSON.stringify(newState));
  }

  setHierarchyCollapsed(collapsed: boolean): void {
    this.hierarchyCollapsedSubject.next(collapsed);
    localStorage.setItem('hierarchy-collapsed', JSON.stringify(collapsed));
  }

  isHierarchyCollapsed(): boolean {
    return this.hierarchyCollapsedSubject.value;
  }

  // Asset selection methods
  setSelectedAsset(asset: Asset | null): void {
    this.selectedAssetSubject.next(asset);
  }

  getSelectedAsset(): Asset | null {
    return this.selectedAssetSubject.value;
  }

  // Filter synchronization methods
  setHierarchyFilter(filter: string): void {
    this.hierarchyFilterSubject.next(filter);
  }

  getHierarchyFilter(): string {
    return this.hierarchyFilterSubject.value;
  }

  // Hierarchy node filtering methods
  setHierarchyNodeFilter(asset: Asset | null): void {
    this.hierarchyNodeFilterSubject.next(asset);
  }

  getHierarchyNodeFilter(): Asset | null {
    return this.hierarchyNodeFilterSubject.value;
  }

  // Utility methods
  resetState(): void {
    this.hierarchyCollapsedSubject.next(false);
    this.selectedAssetSubject.next(null);
    this.hierarchyFilterSubject.next('');
    this.hierarchyNodeFilterSubject.next(null);
    localStorage.removeItem('hierarchy-collapsed');
  }

  // Get layout dimensions based on current state
  getLayoutDimensions(): { hierarchyWidth: string; tableWidth: string } {
    const isCollapsed = this.hierarchyCollapsedSubject.value;
    return {
      hierarchyWidth: isCollapsed ? '60px' : '400px',
      tableWidth: isCollapsed ? 'calc(100% - 60px)' : 'calc(100% - 400px)'
    };
  }
}