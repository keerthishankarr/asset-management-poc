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
  
  // Pending filters (not yet applied)
  pendingSearchTerm = '';
  pendingSelectedCategories: string[] = [];
  pendingSelectedCustomers: string[] = [];
  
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
    
    // Initialize pending filters to match current filters
    this.pendingSearchTerm = this.searchTerm;
    this.pendingSelectedCategories = [...this.selectedCategories];
    this.pendingSelectedCustomers = [...this.selectedCustomers];
    
    this.loadAllAssetsForMapping(); // Load parent asset mapping first
    this.loadAssets();
    this.loadCategories();
    this.loadCustomers();
    
    // Refresh customers list when returning from customer creation
    this.refreshCustomersIfNeeded();
  }

  refreshCustomersIfNeeded(): void {
    // Check if we're returning from customer creation (could be indicated by a query param)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('refresh') === 'customers') {
      const createdAssetId = urlParams.get('created');
      setTimeout(() => {
        this.loadCustomers();
        this.loadAssets(); // Also refresh the main assets list
        
        // Show success message if a customer was just created
        if (createdAssetId) {
          console.log(`Customer created successfully with ID: ${createdAssetId}`);
          // You could add a toast notification here if desired
        }
        
        // Clean up the URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }, 100);
    }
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
    // No longer auto-applies - just updates pending search term
    // Search will be applied when Apply button is clicked
  }

  onCategoryChange(): void {
    // No longer auto-applies - just updates pending categories
    // Categories will be applied when Apply button is clicked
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
    // No longer auto-applies - just updates pending customers
    // Customers will be applied when Apply button is clicked
  }

  applyFilters(): void {
    // Apply pending filters to active filters
    this.searchTerm = this.pendingSearchTerm;
    this.selectedCategories = [...this.pendingSelectedCategories];
    this.selectedCustomers = [...this.pendingSelectedCustomers];
    console.log('Applying filters - selectedCategories:', this.selectedCategories);
    console.log('Applying filters - selectedCustomers:', this.selectedCustomers);
    console.log('Applying filters - searchTerm:', this.searchTerm);
    this.pageIndex = 0;
    this.loadAssets();
  }

  clearAllFilters(): void {
    // Clear both active and pending filters
    this.searchTerm = '';
    this.selectedCategories = [];
    this.selectedCustomers = [];
    this.pendingSearchTerm = '';
    this.pendingSelectedCategories = [];
    this.pendingSelectedCustomers = [];
    this.pageIndex = 0;
    this.loadAssets();
  }

  hasFilterChanges(): boolean {
    // Check if there are any pending filter changes
    return this.pendingSearchTerm !== this.searchTerm ||
           JSON.stringify(this.pendingSelectedCategories.sort()) !== JSON.stringify(this.selectedCategories.sort()) ||
           JSON.stringify(this.pendingSelectedCustomers.sort()) !== JSON.stringify(this.selectedCustomers.sort());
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

  addCustomerAsset(): void {
    this.router.navigate(['/assets/create/customer']);
  }

  addDepotAsset(): void {
    this.router.navigate(['/assets/create/depot']);
  }

  getCustomerNameById(customerId: string): string {
    const customer = this.customers.find(c => c.assetId === customerId);
    return customer ? customer.name : customerId;
  }

  // Debug method to search for specific customer
  searchSpecificCustomer(customerId: string): void {
    console.log(`Manually searching for customer: ${customerId}`);
    this.assetService.searchCustomerById(customerId).subscribe({
      next: (customer) => {
        if (customer) {
          console.log('Customer found via search:', customer);
        } else {
          console.log('Customer not found via search');
        }
      },
      error: (error) => {
        console.error('Error searching for customer:', error);
      }
    });
  }

  // Debug method to force refresh customers
  forceRefreshCustomers(): void {
    console.log('Force refreshing customer list...');
    this.loadingCustomers = true;
    this.assetService.getCustomers().subscribe({
      next: (customers) => {
        console.log('Force refresh result:', customers);
        this.customers = customers;
        this.loadingCustomers = false;
        
        // Check if target customer is now in the list
        const targetCustomer = customers.find(c => c.assetId.includes('8d56e7d0'));
        if (targetCustomer) {
          console.log('Target customer found after force refresh:', targetCustomer);
        } else {
          console.log('Target customer still not found after force refresh');
        }
      },
      error: (error) => {
        console.error('Error force refreshing customers:', error);
        this.loadingCustomers = false;
      }
    });
  }
}