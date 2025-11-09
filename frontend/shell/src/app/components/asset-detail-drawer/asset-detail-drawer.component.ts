import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, HostListener } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AssetService, Asset } from '../../services/asset.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-asset-detail-drawer',
  templateUrl: './asset-detail-drawer.component.html',
  styleUrls: ['./asset-detail-drawer.component.scss']
})
export class AssetDetailDrawerComponent implements OnInit, OnDestroy, OnChanges {
  @Input() visible = false;
  @Input() assetId: string = '';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() assetLoaded = new EventEmitter<Asset>();

  asset: Asset | null = null;
  loading = false;
  childAssets: Asset[] = [];
  drawerTitle = 'Asset Details';
  
  // Edit mode properties
  isEditMode = false;
  editingAsset: Asset | null = null;
  saving = false;
  
  // Child assets table properties
  filteredChildAssets: Asset[] = [];
  childSearchTerm = '';
  selectedChildCategory = '';
  childCategories: string[] = [];
  
  // Parent asset mapping for dynamic lookup
  parentAssetMap: Map<string, string> = new Map();
  
  // Customers for dropdown
  customers: Asset[] = [];
  
  // Depots for Location edit (filtered by customer)
  availableDepots: Asset[] = [];
  allDepots: Asset[] = [];
  
  // Locations for Chargepoint hierarchy
  allLocations: Asset[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private assetService: AssetService,
    private modal: NzModalService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.loadAllAssetsForMapping();
    this.loadCustomers();
    this.loadDepots();
    this.loadLocations();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (this.visible) {
      this.onClose();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['visible'] && this.visible && this.assetId) || 
        (changes['assetId'] && this.visible && this.assetId)) {
      this.loadAsset();
    }
  }

  loadAsset(): void {
    if (!this.assetId) return;
    
    this.loading = true;
    this.assetService.getAssetById(this.assetId)
      .subscribe({
        next: (asset: Asset) => {
          this.asset = asset;
          this.drawerTitle = `${asset.name} - Asset Details`;
          this.assetLoaded.emit(asset);
          this.loadChildAssets();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading asset:', error);
          this.asset = null;
          this.loading = false;
        }
      });
  }

  loadChildAssets(): void {
    if (!this.asset) return;
    
    this.assetService.getAssetDescendants(this.asset.assetId)
      .subscribe({
        next: (descendants) => {
          this.childAssets = descendants || [];
          this.childCategories = [...new Set(this.childAssets.map(child => child.categoryName))];
          this.filterChildAssets();
        },
        error: (error) => {
          console.error('Error loading descendant assets:', error);
          this.childAssets = [];
          this.filteredChildAssets = [];
          this.childCategories = [];
        }
      });
  }

  filterChildAssets(): void {
    let filtered = [...this.childAssets];
    
    if (this.childSearchTerm.trim()) {
      const searchTerm = this.childSearchTerm.toLowerCase();
      filtered = filtered.filter(asset => 
        asset.name.toLowerCase().includes(searchTerm) ||
        asset.assetId.toLowerCase().includes(searchTerm) ||
        asset.categoryName.toLowerCase().includes(searchTerm)
      );
    }
    
    if (this.selectedChildCategory) {
      filtered = filtered.filter(asset => asset.categoryName === this.selectedChildCategory);
    }
    
    this.filteredChildAssets = filtered;
  }

  onChildSearchChange(): void {
    this.filterChildAssets();
  }

  onChildCategoryChange(): void {
    this.filterChildAssets();
  }

  clearChildFilters(): void {
    this.childSearchTerm = '';
    this.selectedChildCategory = '';
    this.filterChildAssets();
  }

  buildParentAssetMap(assets: Asset[]): void {
    this.parentAssetMap.clear();
    assets.forEach(asset => {
      this.parentAssetMap.set(asset.assetId, asset.name);
    });
  }

  loadAllAssetsForMapping(): void {
    this.assetService.getAssets(0, 1000)
      .subscribe({
        next: (response) => {
          this.buildParentAssetMap(response.content || []);
        },
        error: (error) => {
          console.error('Error loading assets for parent mapping:', error);
        }
      });
  }

  loadCustomers(): void {
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          this.customers = customers;
        },
        error: (error) => {
          console.error('Error loading customers for drawer:', error);
          this.customers = [];
        }
      });
  }

  loadDepots(): void {
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allDepots = allAssets.filter(asset => asset.categoryName === 'Depot');
        },
        error: (error) => {
          console.error('Error loading depots:', error);
          this.allDepots = [];
        }
      });
  }

  loadLocations(): void {
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allLocations = allAssets.filter(asset => asset.categoryName === 'Location');
        },
        error: (error) => {
          console.error('Error loading locations:', error);
          this.allLocations = [];
        }
      });
  }

  getParentAssetNameById(parentAssetId: string): string {
    return this.parentAssetMap.get(parentAssetId) || parentAssetId;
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
    return new Date(date).toLocaleString();
  }

  getDataEntries(): Array<{ key: string; value: any }> {
    if (!this.asset?.data) return [];
    
    return Object.entries(this.asset.data).map(([key, value]) => ({
      key: this.formatKey(key),
      value: value
    }));
  }

  formatKey(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  formatValue(value: any): string {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  getValueClass(value: any): string {
    if (Array.isArray(value) || typeof value === 'object') {
      return 'json-value';
    }
    return '';
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.message.success('Copied to clipboard');
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
      this.fallbackCopyTextToClipboard(text);
    });
  }

  private fallbackCopyTextToClipboard(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      this.message.success('Copied to clipboard');
    } catch (err) {
      console.error('Fallback: Unable to copy', err);
    }
    document.body.removeChild(textArea);
  }

  navigateToAsset(assetId: string): void {
    this.assetId = assetId;
    this.loadAsset();
  }

  onClose(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.asset = null;
    this.childAssets = [];
    this.filteredChildAssets = [];
    this.isEditMode = false;
    this.editingAsset = null;
    this.drawerTitle = 'Asset Details';
  }

  refreshAsset(): void {
    this.loadAsset();
  }

  downloadAssetData(): void {
    if (!this.asset) return;
    
    const dataStr = JSON.stringify(this.asset, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `asset-${this.asset.assetId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  isCustomerAsset(): boolean {
    return this.asset?.categoryName === 'Customer';
  }
  
  isChargepointAsset(): boolean {
    return this.asset?.categoryName === 'Chargepoint';
  }
  
  isEditableAsset(): boolean {
    return this.asset?.categoryName === 'Customer' || this.asset?.categoryName === 'Chargepoint';
  }
  
  getInteractiveMessage(): string {
    return 'You can scroll and click other customer or chargepoint assets in the background to view their details here';
  }

  // Get hierarchy names for Chargepoint
  getCustomerNameForChargepoint(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the location (parent)
    const location = this.allLocations.find(l => l.assetId === this.asset!.parentAssetId);
    if (!location?.parentAssetId) return 'N/A';
    
    // Find the depot (grandparent)
    const depot = this.allDepots.find(d => d.assetId === location.parentAssetId);
    if (!depot?.parentAssetId) return 'N/A';
    
    // Find the customer (great-grandparent)
    const customer = this.customers.find(c => c.assetId === depot.parentAssetId);
    return customer?.name || 'N/A';
  }

  getDepotNameForChargepoint(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the location (parent)
    const location = this.allLocations.find(l => l.assetId === this.asset!.parentAssetId);
    if (!location?.parentAssetId) return 'N/A';
    
    // Find the depot (grandparent)
    const depot = this.allDepots.find(d => d.assetId === location.parentAssetId);
    return depot?.name || 'N/A';
  }

  getLocationNameForChargepoint(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the location (parent)
    const location = this.allLocations.find(l => l.assetId === this.asset!.parentAssetId);
    return location?.name || 'N/A';
  }

  enableEditMode(): void {
    if (this.asset && (this.asset.categoryName === 'Customer' || this.asset.categoryName === 'Chargepoint')) {
      this.isEditMode = true;
      this.editingAsset = JSON.parse(JSON.stringify(this.asset));
      if (!this.editingAsset!.data) {
        this.editingAsset!.data = {};
      }
      
      // Handle chargepoint-specific date conversions
      if (this.asset.categoryName === 'Chargepoint') {
        this.convertChargepointDates();
      }
    }
  }
  
  // Convert Chargepoint date fields from string to Date objects for date pickers
  convertChargepointDates(): void {
    if (this.editingAsset?.data) {
      const commissioningDate = this.editingAsset.data.commissioningDate;
      if (commissioningDate && typeof commissioningDate === 'string') {
        try {
          const parsedDate = new Date(commissioningDate);
          if (!isNaN(parsedDate.getTime())) {
            this.editingAsset.data.commissioningDate = parsedDate;
            console.log('Converted chargepoint commissioning date:', commissioningDate, 'to', this.editingAsset.data.commissioningDate);
          } else {
            console.warn('Invalid chargepoint commissioning date format:', commissioningDate);
            this.editingAsset.data.commissioningDate = null;
          }
        } catch (error) {
          console.error('Error converting chargepoint commissioning date:', error);
          this.editingAsset.data.commissioningDate = null;
        }
      } else {
        // Initialize as null if no date value exists
        this.editingAsset.data.commissioningDate = null;
      }
    }
  }

  cancelEdit(): void {
    this.isEditMode = false;
    this.editingAsset = null;
  }

  saveAsset(): void {
    if (!this.editingAsset || !this.asset) return;
    
    // Basic validation
    const errors: string[] = [];
    if (!this.editingAsset.name || this.editingAsset.name.trim() === '') {
      if (this.asset.categoryName === 'Customer') {
        errors.push('Customer name is required');
      } else if (this.asset.categoryName === 'Chargepoint') {
        errors.push('Chargepoint name is required');
      } else {
        errors.push('Asset name is required');
      }
    }
    
    // Chargepoint-specific validations
    if (this.asset.categoryName === 'Chargepoint') {
      if (this.editingAsset.data?.chargepointType && !['AC', 'DC'].includes(this.editingAsset.data.chargepointType)) {
        errors.push('Chargepoint type must be AC or DC');
      }
      if (this.editingAsset.data?.maxPower && this.editingAsset.data.maxPower <= 0) {
        errors.push('Max power must be greater than 0');
      }
    }
    
    if (errors.length > 0) {
      alert('Please fix the following errors before saving:\n' + errors.join('\n'));
      return;
    }
    
    this.saving = true;
    
    const assetToSave = { ...this.editingAsset };
    assetToSave.data = { ...this.editingAsset.data };
    
    // For Chargepoint assets, convert Date object back to string format for API
    if (this.asset.categoryName === 'Chargepoint') {
      const commissioningDate = this.editingAsset.data.commissioningDate;
      if (commissioningDate instanceof Date && !isNaN(commissioningDate.getTime())) {
        assetToSave.data.commissioningDate = commissioningDate.toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
        console.log('Converted chargepoint date for saving:', assetToSave.data.commissioningDate);
      } else if (commissioningDate === null || commissioningDate === undefined) {
        assetToSave.data.commissioningDate = null; // Ensure null is sent to API
      } else if (typeof commissioningDate === 'string') {
        // If it's already a string, validate and keep it
        try {
          const testDate = new Date(commissioningDate);
          if (!isNaN(testDate.getTime())) {
            assetToSave.data.commissioningDate = commissioningDate;
          } else {
            assetToSave.data.commissioningDate = null;
          }
        } catch (error) {
          console.error('Invalid date string during save:', commissioningDate);
          assetToSave.data.commissioningDate = null;
        }
      } else {
        console.warn('Unexpected commissioning date value during save:', commissioningDate);
        assetToSave.data.commissioningDate = null;
      }
    }
    
    this.assetService.updateAsset(assetToSave.assetId, assetToSave)
      .subscribe({
        next: (updatedAsset: Asset) => {
          this.asset = updatedAsset;
          this.isEditMode = false;
          this.editingAsset = null;
          this.saving = false;
          this.message.success('Asset updated successfully');
          this.assetLoaded.emit(updatedAsset);
        },
        error: (error) => {
          console.error('Error updating asset:', error);
          this.saving = false;
          this.message.error('Failed to update asset. Please try again.');
        }
      });
  }

  deleteChildAsset(childAsset: Asset): void {
    this.assetService.getAssetDescendants(childAsset.assetId).subscribe({
      next: (descendants) => {
        const activeChildren = descendants.filter(child => !child.isDeleted);
        
        if (activeChildren.length > 0) {
          this.modal.error({
            nzTitle: 'Cannot Delete Asset',
            nzContent: `
              <p>Asset "${childAsset.name}" cannot be deleted because it has ${activeChildren.length} active child assets.</p>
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
          this.modal.confirm({
            nzTitle: 'Delete Child Asset',
            nzContent: `
              <p>Are you sure you want to delete the asset <strong>"${childAsset.name}"</strong>?</p>
              <p><small>Asset ID: ${childAsset.assetId}</small></p>
              <p><small>Category: ${childAsset.categoryName}</small></p>
              <br/>
              <p><strong>This action cannot be undone.</strong></p>
            `,
            nzOkText: 'Delete',
            nzOkType: 'primary',
            nzOkDanger: true,
            nzCancelText: 'Cancel',
            nzWidth: 450,
            nzOnOk: () => this.performChildDelete(childAsset)
          });
        }
      },
      error: (error) => {
        console.error('Error checking child asset children:', error);
        this.message.error('Failed to check asset dependencies. Please try again.');
      }
    });
  }

  private performChildDelete(childAsset: Asset): void {
    this.saving = true;
    this.assetService.deleteAsset(childAsset.assetId).subscribe({
      next: () => {
        this.message.success(`Asset "${childAsset.name}" has been deleted successfully.`);
        this.loadChildAssets();
        this.saving = false;
      },
      error: (error) => {
        console.error('Error deleting child asset:', error);
        this.saving = false;
        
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

  formatAssetLinks(assetLinks: any): string {
    if (!assetLinks) return 'N/A';
    
    if (typeof assetLinks === 'string') {
      try {
        const parsed = JSON.parse(assetLinks);
        return JSON.stringify(parsed, null, 2);
      } catch (error) {
        return assetLinks;
      }
    }
    
    if (typeof assetLinks === 'object') {
      return JSON.stringify(assetLinks, null, 2);
    }
    
    return String(assetLinks);
  }
}