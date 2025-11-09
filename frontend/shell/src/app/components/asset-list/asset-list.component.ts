import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AssetService, Asset, AssetResponse } from '../../services/asset.service';
import { LayoutStateService } from '../../services/layout-state.service';
import { NzTreeNodeOptions, NzFormatEmitEvent } from 'ng-zorro-antd/tree';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-asset-list',
  templateUrl: './asset-list.component.html',
  styleUrls: ['./asset-list.component.scss']
})
export class AssetListComponent implements OnInit, OnDestroy {
  @Input() availableWidth: string = '100%';
  @Input() isInCombinedView: boolean = false;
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

  // Hierarchy tree properties
  hierarchyNodes: NzTreeNodeOptions[] = [];
  loadingHierarchy = false;
  selectedHierarchyNode: any = null;
  allHierarchyAssets: Asset[] = [];
  isTreeExpanded = false; // Track current expansion state
  
  // Drawer properties
  drawerVisible = false;
  selectedAssetId = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    private assetService: AssetService,
    private layoutStateService: LayoutStateService,
    private router: Router,
    private modal: NzModalService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    // Subscribe to selected asset changes from hierarchy
    this.layoutStateService.selectedAsset$
      .pipe(takeUntil(this.destroy$))
      .subscribe(asset => {
        if (asset && this.isInCombinedView) {
          this.highlightAssetInTable(asset);
        }
      });
    
    // Subscribe to hierarchy filter changes
    this.layoutStateService.hierarchyFilter$
      .pipe(takeUntil(this.destroy$))
      .subscribe(filter => {
        if (this.isInCombinedView && filter !== this.searchTerm) {
          this.searchTerm = filter;
          this.pendingSearchTerm = filter;
          this.applyFilters();
        }
      });

    // Subscribe to hierarchy node filter changes for proper hierarchical filtering
    this.layoutStateService.hierarchyNodeFilter$
      .pipe(takeUntil(this.destroy$))
      .subscribe(asset => {
        if (this.isInCombinedView && asset) {
          console.log('Hierarchy node filter changed to:', asset.name, asset.categoryName);
          
          // Set the selected hierarchy node to trigger hierarchical filtering
          this.selectedHierarchyNode = {
            key: asset.assetId,
            category: asset.categoryName,
            assetData: asset
          };
          
          // Clear search term to rely on hierarchical filtering
          this.searchTerm = '';
          this.pendingSearchTerm = '';
          
          // Reset page and reload assets with hierarchy filter
          this.pageIndex = 0;
          this.loadAssets();
        } else if (this.isInCombinedView && !asset) {
          // Clear hierarchy filter
          this.selectedHierarchyNode = null;
          this.pageIndex = 0;
          this.loadAssets();
        }
      });
    console.log(`Component initialized - pageIndex: ${this.pageIndex}, pageSize: ${this.pageSize}`);
    
    // Initialize pending filters to match current filters
    this.pendingSearchTerm = this.searchTerm;
    this.pendingSelectedCategories = [...this.selectedCategories];
    this.pendingSelectedCustomers = [...this.selectedCustomers];
    
    this.loadAllAssetsForMapping(); // Load parent asset mapping first
    this.loadAssets();
    this.loadCategories();
    this.loadCustomers();
    this.loadHierarchy(); // Load hierarchy tree
    
    // Refresh customers list when returning from customer creation
    this.refreshCustomersIfNeeded();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
    console.log(`Loading assets - page: ${this.pageIndex}, size: ${this.pageSize}, categories: ${this.selectedCategories}, customers: ${this.selectedCustomers}, search: ${this.searchTerm}, hierarchy: ${this.selectedHierarchyNode?.title}`);
    
    // Determine which customers to filter by based on hierarchy selection
    let customersToFilter = [...this.selectedCustomers];
    
    if (this.selectedHierarchyNode) {
      // Add the selected hierarchy node and its descendants to filter
      const hierarchyCustomerIds = this.getHierarchyFilterIds();
      customersToFilter = [...customersToFilter, ...hierarchyCustomerIds];
    }
    
    // Use the enhanced filtering service method
    this.assetService.getAssetsWithFilters(
      this.pageIndex, 
      this.pageSize, 
      this.selectedCategories, 
      customersToFilter, 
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
    this.selectedHierarchyNode = null; // Clear hierarchy selection too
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

  onAssetIdClick(asset: Asset): void {
    if (asset.categoryName === 'Customer' || asset.categoryName === 'Chargepoint') {
      // Open drawer for customer and chargepoint assets or update to new asset if drawer is already open
      this.selectedAssetId = asset.assetId;
      this.drawerVisible = true;
    } else {
      // Copy to clipboard for other assets (existing behavior)
      this.copyToClipboard(asset.assetId);
    }
  }

  onDrawerVisibilityChange(visible: boolean): void {
    this.drawerVisible = visible;
    if (!visible) {
      this.selectedAssetId = '';
    }
  }

  onAssetLoadedInDrawer(asset: Asset): void {
    // Optionally refresh the table or handle asset updates
    console.log('Asset loaded in drawer:', asset);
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

  addLocationAsset(): void {
    this.router.navigate(['/assets/create/location']);
  }

  addChargepointAsset(): void {
    this.router.navigate(['/assets/create/chargepoint']);
  }

  addEvseAsset(): void {
    this.router.navigate(['/assets/create/evse']);
  }

  addFleetAsset(): void {
    this.router.navigate(['/assets/create/fleet']);
  }

  addVehicleAsset(): void {
    this.router.navigate(['/assets/create/vehicle']);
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

  // Hierarchy tree methods
  loadHierarchy(): void {
    this.loadingHierarchy = true;
    console.log('Loading hierarchy tree...');
    
    // Load all assets to build hierarchy
    this.assetService.getAssets(0, 2000).subscribe({
      next: (response: AssetResponse) => {
        const allAssets = response.content || [];
        this.allHierarchyAssets = allAssets;
        this.buildHierarchyTree(allAssets);
        this.loadingHierarchy = false;
      },
      error: (error: any) => {
        console.error('Error loading hierarchy:', error);
        this.loadingHierarchy = false;
        this.createSampleHierarchy();
      }
    });
  }

  private buildHierarchyTree(allAssets: Asset[]): void {
    // Filter for Customer, Depot, Location, and Fleet
    const hierarchyAssets = allAssets.filter(asset => 
      ['Customer', 'Depot', 'Location', 'Fleet'].includes(asset.categoryName) && !asset.isDeleted
    );
    
    // Get root customers (no parent)
    const customers = hierarchyAssets.filter(asset => 
      asset.categoryName === 'Customer' && (!asset.parentAssetId || asset.parentAssetId === '')
    );
    
    console.log(`Building hierarchy from ${customers.length} customers`);
    
    this.hierarchyNodes = customers.map(customer => 
      this.createHierarchyNode(customer, hierarchyAssets)
    );
  }

  private createHierarchyNode(asset: Asset, allAssets: Asset[]): NzTreeNodeOptions {
    // Find direct children based on category hierarchy: Customer -> (Depot, Fleet) -> Location
    let allowedChildCategories: string[] = [];
    
    switch (asset.categoryName) {
      case 'Customer':
        allowedChildCategories = ['Depot', 'Fleet'];
        break;
      case 'Depot':
        allowedChildCategories = ['Location'];
        break;
      case 'Location':
        allowedChildCategories = []; // Locations are leaf nodes in this hierarchy
        break;
      case 'Fleet':
        allowedChildCategories = []; // Fleets are leaf nodes in this hierarchy
        break;
    }
    
    const children = allAssets.filter(child => 
      child.parentAssetId === asset.assetId && 
      allowedChildCategories.includes(child.categoryName) &&
      !child.isDeleted
    );
    
    return {
      title: asset.name,
      key: asset.assetId,
      icon: this.getHierarchyIconForCategory(asset.categoryName),
      isLeaf: children.length === 0,
      expanded: false, // Tree collapsed by default - users can expand as needed
      category: asset.categoryName,
      assetData: asset,
      children: children.map(child => this.createHierarchyNode(child, allAssets))
    };
  }

  private getHierarchyIconForCategory(category: string): string {
    const iconMap: { [key: string]: string } = {
      'Customer': 'user',
      'Depot': 'home',
      'Location': 'environment',
      'Fleet': 'car'
    };
    return iconMap[category] || 'folder';
  }

  getHierarchyCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Customer': 'blue',
      'Depot': 'green',
      'Location': 'orange',
      'Fleet': 'magenta'
    };
    return colors[category] || 'default';
  }

  onHierarchyNodeClick(event: NzFormatEmitEvent): void {
    const node = event.node;
    if (node) {
      console.log('Hierarchy node clicked:', node.title, 'Category:', (node.origin as any)?.category);
      this.selectedHierarchyNode = node.origin;
      this.pageIndex = 0; // Reset to first page
      this.loadAssets(); // Reload assets with hierarchy filter
    }
  }

  onHierarchyNodeExpand(event: NzFormatEmitEvent): void {
    const node = event.node;
    if (node) {
      console.log(`Hierarchy node ${node.isExpanded ? 'expanded' : 'collapsed'}:`, node.title);
      // Update the global expansion state based on current tree state
      this.updateTreeExpansionState();
    }
  }

  private updateTreeExpansionState(): void {
    // Check if all expandable nodes are expanded
    const allExpanded = this.areAllNodesExpanded(this.hierarchyNodes);
    // Check if all expandable nodes are collapsed
    const allCollapsed = this.areAllNodesCollapsed(this.hierarchyNodes);
    
    if (allExpanded) {
      this.isTreeExpanded = true;
    } else if (allCollapsed) {
      this.isTreeExpanded = false;
    }
    // If mixed state, keep current button state
  }

  private areAllNodesExpanded(nodes: NzTreeNodeOptions[]): boolean {
    for (const node of nodes) {
      if (!node.isLeaf) {
        if (!node.expanded) {
          return false;
        }
        if (node.children && !this.areAllNodesExpanded(node.children)) {
          return false;
        }
      }
    }
    return true;
  }

  private areAllNodesCollapsed(nodes: NzTreeNodeOptions[]): boolean {
    for (const node of nodes) {
      if (!node.isLeaf) {
        if (node.expanded) {
          return false;
        }
        if (node.children && !this.areAllNodesCollapsed(node.children)) {
          return false;
        }
      }
    }
    return true;
  }

  private getHierarchyFilterIds(): string[] {
    if (!this.selectedHierarchyNode) {
      return [];
    }
    
    const nodeData = this.selectedHierarchyNode;
    const assetId = nodeData.key;
    
    // Always include the selected node itself
    const ids = [assetId];
    
    // If it's a Customer, Depot, or Fleet, we need to get all descendants
    // For Location, we just want that location's children
    if (nodeData.category === 'Customer') {
      // For customers, we want to show all assets under this customer
      ids.push(...this.getCustomerDescendantIds(assetId));
    } else if (nodeData.category === 'Depot') {
      // For depots, show all assets under this depot
      ids.push(...this.getDepotDescendantIds(assetId));
    } else if (nodeData.category === 'Fleet') {
      // For fleets, show all assets under this fleet
      ids.push(...this.getFleetDescendantIds(assetId));
    }
    // For Location, just the location ID (already added above)
    
    return [...new Set(ids)]; // Remove duplicates
  }

  private getCustomerDescendantIds(customerId: string): string[] {
    const customerAssets = this.allHierarchyAssets.filter(asset => 
      this.isAssetDescendantOf(asset, customerId)
    );
    return customerAssets.map(asset => asset.assetId);
  }

  private getDepotDescendantIds(depotId: string): string[] {
    const depotAssets = this.allHierarchyAssets.filter(asset => 
      this.isAssetDescendantOf(asset, depotId)
    );
    return depotAssets.map(asset => asset.assetId);
  }

  private getFleetDescendantIds(fleetId: string): string[] {
    const fleetAssets = this.allHierarchyAssets.filter(asset => 
      this.isAssetDescendantOf(asset, fleetId)
    );
    return fleetAssets.map(asset => asset.assetId);
  }

  private isAssetDescendantOf(asset: Asset, ancestorId: string): boolean {
    if (asset.parentAssetId === ancestorId) {
      return true;
    }
    
    if (asset.parentAssetId) {
      const parent = this.allHierarchyAssets.find(a => a.assetId === asset.parentAssetId);
      if (parent) {
        return this.isAssetDescendantOf(parent, ancestorId);
      }
    }
    
    return false;
  }

  clearTreeSelection(): void {
    this.selectedHierarchyNode = null;
    this.pageIndex = 0;
    this.loadAssets();
  }

  toggleTreeExpansion(): void {
    this.isTreeExpanded = !this.isTreeExpanded;
    this.expandCollapseTreeNodes(this.hierarchyNodes, this.isTreeExpanded);
    this.hierarchyNodes = [...this.hierarchyNodes]; // Trigger change detection
  }

  private expandCollapseTreeNodes(nodes: NzTreeNodeOptions[], expand: boolean): void {
    nodes.forEach(node => {
      node.expanded = expand;
      if (node.children) {
        this.expandCollapseTreeNodes(node.children, expand);
      }
    });
  }

  private createSampleHierarchy(): void {
    this.hierarchyNodes = [
      {
        title: 'Sample Customer 1',
        key: 'sample-customer-1',
        icon: 'user',
        isLeaf: false,
        expanded: false,
        category: 'Customer',
        children: [
          {
            title: 'Toronto Depot',
            key: 'sample-depot-1',
            icon: 'home',
            isLeaf: false,
            expanded: false,
            category: 'Depot',
            children: [
              {
                title: 'Downtown Location',
                key: 'sample-location-1',
                icon: 'environment',
                isLeaf: true,
                category: 'Location',
                children: []
              },
              {
                title: 'Uptown Location',
                key: 'sample-location-2',
                icon: 'environment',
                isLeaf: true,
                category: 'Location',
                children: []
              }
            ]
          }
        ]
      },
      {
        title: 'Sample Customer 2',
        key: 'sample-customer-2',
        icon: 'user',
        isLeaf: false,
        expanded: false,
        category: 'Customer',
        children: [
          {
            title: 'Montreal Depot',
            key: 'sample-depot-2',
            icon: 'home',
            isLeaf: false,
            expanded: false,
            category: 'Depot',
            children: [
              {
                title: 'Central Location',
                key: 'sample-location-3',
                icon: 'environment',
                isLeaf: true,
                category: 'Location',
                children: []
              }
            ]
          }
        ]
      }
    ];
  }

  // Helper method to highlight asset in table when selected from hierarchy
  private highlightAssetInTable(asset: Asset): void {
    // Find the asset in the current table data and scroll to it if needed
    const assetIndex = this.assets.findIndex(a => a.assetId === asset.assetId);
    if (assetIndex >= 0) {
      // Asset is visible in current page, highlight it
      setTimeout(() => {
        const tableRows = document.querySelectorAll('tr[data-asset-id]');
        tableRows.forEach(row => row.classList.remove('highlighted-row'));
        
        const targetRow = document.querySelector(`tr[data-asset-id="${asset.assetId}"]`);
        if (targetRow) {
          targetRow.classList.add('highlighted-row');
          targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } else {
      // Asset is not in current page, might need to search or filter
      console.log('Selected asset not visible in current table view:', asset.name);
    }
  }

  // Get table container width based on available width
  getTableWidth(): string {
    return this.isInCombinedView ? this.availableWidth : '100%';
  }

  // Delete asset with confirmation and child validation
  deleteAsset(asset: Asset): void {
    // First check if asset has children
    this.assetService.getAssetDescendants(asset.assetId).subscribe({
      next: (descendants) => {
        const activeChildren = descendants.filter(child => !child.isDeleted);
        
        if (activeChildren.length > 0) {
          // Show error modal for assets with children
          this.modal.error({
            nzTitle: 'Cannot Delete Asset',
            nzContent: `
              <p>Asset "${asset.name}" cannot be deleted because it has ${activeChildren.length} active child assets.</p>
              <p>Please delete the child assets first before deleting this asset.</p>
              <br/>
              <p><strong>Child assets:</strong></p>
              <ul>
                ${activeChildren.slice(0, 5).map(child => `<li>${child.name} (${child.categoryName})</li>`).join('')}
                ${activeChildren.length > 5 ? `<li>... and ${activeChildren.length - 5} more</li>` : ''}
              </ul>
            `,
            nzOkText: 'OK',
            nzWidth: 500
          });
        } else {
          // Show confirmation dialog for assets without children
          this.modal.confirm({
            nzTitle: 'Delete Asset',
            nzContent: `
              <p>Are you sure you want to delete the asset <strong>"${asset.name}"</strong>?</p>
              <p><small>Asset ID: ${asset.assetId}</small></p>
              <p><small>Category: ${asset.categoryName}</small></p>
              <br/>
              <p><strong>This action cannot be undone.</strong></p>
            `,
            nzOkText: 'Delete',
            nzOkType: 'primary',
            nzOkDanger: true,
            nzCancelText: 'Cancel',
            nzWidth: 450,
            nzOnOk: () => this.performDelete(asset)
          });
        }
      },
      error: (error) => {
        console.error('Error checking asset children:', error);
        this.message.error('Failed to check asset dependencies. Please try again.');
      }
    });
  }

  // Perform the actual delete operation
  private performDelete(asset: Asset): void {
    this.loading = true;
    this.assetService.deleteAsset(asset.assetId).subscribe({
      next: () => {
        this.message.success(`Asset "${asset.name}" has been deleted successfully.`);
        this.loadAssets(); // Reload the assets list
        this.loadHierarchy(); // Reload hierarchy tree to reflect changes
      },
      error: (error) => {
        console.error('Error deleting asset:', error);
        this.loading = false;
        
        // Handle specific error cases
        if (error.status === 409) {
          this.message.error('Cannot delete asset: It has active child assets.');
        } else if (error.status === 404) {
          this.message.error('Asset not found.');
        } else {
          this.message.error('Failed to delete asset. Please try again.');
        }
      }
    });
  }
}