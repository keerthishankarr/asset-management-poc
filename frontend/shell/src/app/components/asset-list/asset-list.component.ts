import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset, AssetResponse } from '../../services/asset.service';

@Component({
  selector: 'app-asset-list',
  templateUrl: './asset-list.component.html',
  styleUrls: ['./asset-list.component.scss']
})
export class AssetListComponent implements OnInit {
  assets: Asset[] = [];
  loading = false;
  total = 0;
  pageSize = 25;
  pageIndex = 0;
  searchTerm = '';
  selectedCategories: string[] = [];
  selectedCustomers: string[] = [];
  categories: string[] = [];
  customers: Asset[] = [];
  loadingCustomers = false;
  
  // Parent asset mapping for dynamic lookup
  parentAssetMap: Map<string, string> = new Map();
  
  // Sorting properties
  sortField: string | null = null;
  sortOrder: 'ascend' | 'descend' | null = null;

  constructor(
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log(`Component initialized - pageIndex: ${this.pageIndex}, pageSize: ${this.pageSize}`);
    this.loadAllAssetsForMapping(); // Load parent asset mapping first
    this.loadAssets();
    this.loadCategories();
    this.loadCustomers();
  }

  loadAssets(): void {
    this.loading = true;
    console.log(`Loading assets - page: ${this.pageIndex}, size: ${this.pageSize}, categories: ${this.selectedCategories}, customers: ${this.selectedCustomers}, search: ${this.searchTerm}`);
    
    // Use the enhanced filtering service method
    this.assetService.getAssetsWithFilters(
      this.pageIndex, 
      this.pageSize, 
      this.selectedCategories, 
      this.selectedCustomers, 
      this.searchTerm, 
      this.sortField || undefined, 
      this.sortOrder || undefined
    ).subscribe({
      next: (response: AssetResponse) => {
        console.log('Assets loaded successfully:', response);
        console.log(`Received ${response.content?.length || 0} assets out of ${response.totalElements || 0} total`);
        this.assets = response.content || [];
        this.total = response.totalElements || 0;
        this.loading = false;
        console.log(`Updated component state - assets: ${this.assets.length}, total: ${this.total}`);
      },
      error: (error: any) => {
        console.error('Error loading assets:', error);
        this.loading = false;
        this.loadAssetsDirectly();
      }
    });
  }

  // Fallback method to simulate asset data when API is secured
  loadAssetsDirectly(): void {
    console.log('Using fallback data - this means API call failed');
    
    // Fallback to sample data with same filtering logic
    const response = (this.assetService as any).getSampleAssetsWithFilters(
      this.pageIndex, 
      this.pageSize, 
      this.selectedCategories, 
      this.selectedCustomers, 
      this.searchTerm, 
      this.sortField || undefined, 
      this.sortOrder || undefined
    );
    
    this.assets = response.content;
    this.total = response.totalElements;
    this.loading = false;
  }

  loadCategories(): void {
    this.categories = ['Customer', 'Depot', 'Location', 'Chargepoint', 'EVSE', 'Connector', 'Fleet', 'Vehicle', 'IdTag'];
  }

  onSearch(): void {
    this.pageIndex = 0;
    this.loadAssets();
  }

  onCategoryChange(): void {
    this.pageIndex = 0;
    this.loadAssets();
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          console.log('Customers loaded successfully:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers:', error);
          this.loadingCustomers = false;
        }
      });
  }

  onCustomerChange(): void {
    this.pageIndex = 0;
    this.loadAssets();
  }

  clearAllFilters(): void {
    this.searchTerm = '';
    this.selectedCategories = [];
    this.selectedCustomers = [];
    this.pageIndex = 0;
    this.loadAssets();
  }

  onPageChange(page: number): void {
    console.log(`Page change requested: ${page}, setting pageIndex to: ${page - 1}`);
    this.pageIndex = page - 1;
    this.loadAssets();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 0; // Reset to first page when changing page size
    this.loadAssets();
  }

  onSortChange(field: string, order: string | null): void {
    console.log(`Sort changed - field: ${field}, order: ${order}`);
    const validOrder = order === 'ascend' || order === 'descend' ? order : null;
    this.sortField = validOrder ? field : null;
    this.sortOrder = validOrder;
    this.pageIndex = 0; // Reset to first page when sorting
    this.loadAssets();
  }

  viewAsset(asset: Asset): void {
    this.router.navigate(['/assets', asset.assetId]);
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Customer': 'blue',
      'Depot': 'green',
      'Location': 'orange',
      'Chargepoint': 'purple',
      'EVSE': 'red',
      'Connector': 'cyan',
      'Fleet': 'magenta',
      'Vehicle': 'lime',
      'IdTag': 'gold'
    };
    return colors[category] || 'default';
  }

  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString();
  }

  trackByAssetId(index: number, item: Asset): string {
    return item.assetId;
  }

  // Build parent asset mapping for dynamic lookup
  buildParentAssetMap(assets: Asset[]): void {
    this.parentAssetMap.clear();
    assets.forEach(asset => {
      this.parentAssetMap.set(asset.assetId, asset.name);
    });
  }

  // Load all assets to build parent mapping
  loadAllAssetsForMapping(): void {
    this.assetService.getAssets(0, 1000) // Load more assets to build comprehensive mapping
      .subscribe({
        next: (response: AssetResponse) => {
          this.buildParentAssetMap(response.content || []);
        },
        error: (error: any) => {
          console.error('Error loading assets for parent mapping:', error);
        }
      });
  }

  // Get parent asset name by ID
  getParentAssetNameById(parentAssetId: string): string {
    return this.parentAssetMap.get(parentAssetId) || parentAssetId;
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      console.log('Copied to clipboard:', text);
      // You could add a toast notification here if desired
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
      // Fallback method for older browsers
      this.fallbackCopyTextToClipboard(text);
    });
  }

  private fallbackCopyTextToClipboard(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        console.log('Fallback: Copied to clipboard:', text);
      }
    } catch (err) {
      console.error('Fallback: Failed to copy:', err);
    }
    
    document.body.removeChild(textArea);
  }
}