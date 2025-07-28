import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-asset-detail',
  templateUrl: './asset-detail.component.html',
  styleUrls: ['./asset-detail.component.scss']
})
export class AssetDetailComponent implements OnInit {
  asset: Asset | null = null;
  loading = false;
  assetId: string;
  childAssets: Asset[] = [];
  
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
  
  // Locations for Chargepoint edit (filtered by depot)
  availableLocations: Asset[] = [];
  allLocations: Asset[] = [];
  
  // Chargepoints for EVSE edit (filtered by location)
  availableChargepoints: Asset[] = [];
  allChargepoints: Asset[] = [];
  
  // Form options for editing
  testAssetOptions = [
    { label: 'Yes', value: true },
    { label: 'No', value: false }
  ];
  
  statusOptions = [
    { label: 'Active', value: false },
    { label: 'Inactive', value: true }
  ];
  
  countryOptions = [
    { label: 'United States', value: 'US' },
    { label: 'Canada', value: 'CA' },
    { label: 'Mexico', value: 'MX' }
  ];
  
  stateOptions: { [key: string]: { label: string; value: string }[] } = {
    'US': [
      { label: 'California', value: 'CA' },
      { label: 'Texas', value: 'TX' },
      { label: 'New York', value: 'NY' },
      { label: 'Florida', value: 'FL' },
      { label: 'Illinois', value: 'IL' },
      { label: 'Pennsylvania', value: 'PA' },
      { label: 'Ohio', value: 'OH' },
      { label: 'Georgia', value: 'GA' },
      { label: 'North Carolina', value: 'NC' },
      { label: 'Michigan', value: 'MI' }
    ],
    'CA': [
      { label: 'Ontario', value: 'ON' },
      { label: 'Quebec', value: 'QC' },
      { label: 'British Columbia', value: 'BC' },
      { label: 'Alberta', value: 'AB' },
      { label: 'Manitoba', value: 'MB' },
      { label: 'Saskatchewan', value: 'SK' },
      { label: 'Nova Scotia', value: 'NS' },
      { label: 'New Brunswick', value: 'NB' },
      { label: 'Newfoundland and Labrador', value: 'NL' },
      { label: 'Prince Edward Island', value: 'PE' }
    ],
    'MX': [
      { label: 'Aguascalientes', value: 'AGU' },
      { label: 'Baja California', value: 'BCN' },
      { label: 'Baja California Sur', value: 'BCS' },
      { label: 'Campeche', value: 'CAM' },
      { label: 'Chiapas', value: 'CHP' },
      { label: 'Chihuahua', value: 'CHH' },
      { label: 'Mexico City', value: 'CMX' },
      { label: 'Coahuila', value: 'COA' },
      { label: 'Colima', value: 'COL' },
      { label: 'Durango', value: 'DUR' }
    ]
  };
  
  availableStates: { label: string; value: string }[] = [];
  
  // Timezone options for US, Canada, and Mexico
  timezoneOptions = [
    // US Timezones
    { label: 'Eastern Standard Time (EST)', value: 'America/New_York', country: 'US' },
    { label: 'Central Standard Time (CST)', value: 'America/Chicago', country: 'US' },
    { label: 'Mountain Standard Time (MST)', value: 'America/Denver', country: 'US' },
    { label: 'Pacific Standard Time (PST)', value: 'America/Los_Angeles', country: 'US' },
    { label: 'Alaska Standard Time (AKST)', value: 'America/Anchorage', country: 'US' },
    { label: 'Hawaii Standard Time (HST)', value: 'Pacific/Honolulu', country: 'US' },
    // Canada Timezones
    { label: 'Atlantic Standard Time (AST)', value: 'America/Halifax', country: 'CA' },
    { label: 'Eastern Standard Time (EST) - Toronto', value: 'America/Toronto', country: 'CA' },
    { label: 'Central Standard Time (CST) - Winnipeg', value: 'America/Winnipeg', country: 'CA' },
    { label: 'Mountain Standard Time (MST) - Calgary', value: 'America/Calgary', country: 'CA' },
    { label: 'Pacific Standard Time (PST) - Vancouver', value: 'America/Vancouver', country: 'CA' },
    // Mexico Timezones
    { label: 'Mexico Central Time', value: 'America/Mexico_City', country: 'MX' },
    { label: 'Mexico Pacific Time', value: 'America/Mazatlan', country: 'MX' },
    { label: 'Mexico Mountain Time', value: 'America/Chihuahua', country: 'MX' }
  ];
  
  // Off hours charging options
  offHoursChargingOptions = [
    { label: 'Allowed', value: 'Allowed' },
    { label: 'Not Allowed', value: 'Not Allowed' }
  ];
  
  // Guest charging options
  guestChargingOptions = [
    { label: 'Allowed', value: 'Allowed' },
    { label: 'Not Allowed', value: 'Not Allowed' }
  ];
  
  // Chargepoint-specific options
  chargepointTypeOptions = [
    { label: 'AC', value: 'AC' },
    { label: 'DC', value: 'DC' }
  ];
  
  chargepointStatusOptions = [
    { label: 'Not Commissioned', value: 'Not Commissioned' },
    { label: 'Commissioned', value: 'Commissioned' },
    { label: 'Decommissioned', value: 'Decommissioned' }
  ];
  
  phasesOptions = [
    { label: '1', value: 1 },
    { label: '3', value: 3 }
  ];
  
  authorizationOptions = [
    { label: 'Required', value: true },
    { label: 'Not Required', value: false }
  ];
  
  chargingRateUnitOptions = [
    { label: 'W', value: 'W' },
    { label: 'A', value: 'A' }
  ];

  // EVSE-specific options
  evseTypeOptions = [
    { label: 'AC Type 1', value: 'AC Type 1' },
    { label: 'CHAdeMO', value: 'CHAdeMO' },
    { label: 'CCS Type 1', value: 'CCS Type 1' }
  ];

  evseStatusOptions = [
    { label: 'Not Commissioned', value: 'Not Commissioned' },
    { label: 'Commissioned', value: 'Commissioned' },
    { label: 'Decommissioned', value: 'Decommissioned' }
  ];

  authorizationsSupportedOptions = [
    { label: 'Auto Charge', value: 'Auto Charge' },
    { label: 'RFID', value: 'RFID' },
    { label: 'Plug N Charge', value: 'Plug N Charge' },
    { label: 'None', value: 'None' }
  ];

  // Connector management properties
  connectorTypeOptions = [
    { label: 'AC PlugIn', value: 'AC PlugIn' },
    { label: 'DC PlugIn', value: 'DC PlugIn' }
  ];

  // Connector modal properties
  isConnectorModalVisible = false;
  connectorForm: any = {};
  editingConnectorIndex: number = -1;
  isEditingConnector = false;

  // Vehicle-specific options
  vehicleTypeOptions = [
    { label: 'Transit Bus', value: 'Transit Bus' },
    { label: 'School Bus', value: 'School Bus' },
    { label: 'Truck', value: 'Truck' },
    { label: 'Last Mile Delivery', value: 'Last Mile Delivery' },
    { label: 'Cars', value: 'Cars' },
    { label: 'Other', value: 'Other' }
  ];

  telematicsProviderOptions = [
    { label: 'Geotab', value: 'Geotab' },
    { label: 'Samsara', value: 'Samsara' },
    { label: 'OEM', value: 'OEM' }
  ];

  lifecycleStatusOptions = [
    { label: 'Commissioned', value: 'Commissioned' },
    { label: 'Decommissioned', value: 'Decommissioned' }
  ];

  socketTypeOptions = [
    { label: 'AC', value: 'AC' },
    { label: 'DC', value: 'DC' }
  ];

  preconditioningOptions = [
    { label: 'Enabled', value: true },
    { label: 'Disabled', value: false }
  ];

  preconditioningTypeOptions = [
    { label: 'Static', value: 'Static' },
    { label: 'Dynamic', value: 'Dynamic' }
  ];

  yesNoOptions = [
    { label: 'Yes', value: true },
    { label: 'No', value: false }
  ];

  // Fleets for Vehicle edit (hierarchy validation)
  fleets: Asset[] = [];
  allFleets: Asset[] = [];
  availableFleets: Asset[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private assetService: AssetService,
    private modal: NzModalService,
    private message: NzMessageService
  ) {
    this.assetId = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    this.loadAllAssetsForMapping(); // Load parent asset mapping first
    this.loadCustomers(); // Load customers for dropdown
    this.loadDepots(); // Load depots for Location edit
    this.loadLocations(); // Load locations for Chargepoint edit
    this.loadChargepoints(); // Load chargepoints for EVSE edit
    this.loadFleets(); // Load fleets for Vehicle edit
    this.loadAsset();
  }

  loadAsset(): void {
    if (!this.assetId) return;
    
    this.loading = true;
    this.assetService.getAssetById(this.assetId)
      .subscribe({
        next: (asset: Asset) => {
          this.asset = asset;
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

  // Child assets filtering methods
  filterChildAssets(): void {
    let filtered = [...this.childAssets];
    
    // Apply search filter
    if (this.childSearchTerm.trim()) {
      const searchTerm = this.childSearchTerm.toLowerCase();
      filtered = filtered.filter(asset => 
        asset.name.toLowerCase().includes(searchTerm) ||
        asset.assetId.toLowerCase().includes(searchTerm) ||
        asset.categoryName.toLowerCase().includes(searchTerm)
      );
    }
    
    // Apply category filter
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
        next: (response) => {
          this.buildParentAssetMap(response.content || []);
        },
        error: (error) => {
          console.error('Error loading assets for parent mapping:', error);
        }
      });
  }

  // Load customers for dropdown
  loadCustomers(): void {
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          console.log('Customers loaded for detail component:', customers);
          this.customers = customers;
        },
        error: (error) => {
          console.error('Error loading customers for detail component:', error);
          this.customers = [];
        }
      });
  }

  // Load all depots for Location edit
  loadDepots(): void {
    // TODO: Replace with dedicated depot API for better scalability
    // For now, use higher limit but add performance warning
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allDepots = allAssets.filter(asset => asset.categoryName === 'Depot');
          console.log('Depots loaded:', this.allDepots.length);
          
          // Log if we're approaching the limit (indicates need for better solution)
          if (this.allDepots.length > 1500) {
            console.warn('Large number of depots loaded. Consider implementing dedicated depot API.');
          }
        },
        error: (error) => {
          console.error('Error loading depots:', error);
          this.allDepots = [];
        }
      });
  }

  // Filter depots based on selected customer for Location edit
  onLocationCustomerChange(customerId: string): void {
    const previousCustomerId = this.editingAsset?.data?.selectedCustomerId;
    
    if (customerId) {
      this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === customerId);
    } else {
      this.availableDepots = [];
    }
    
    // Only clear depot selection if customer actually changed (not during initialization)
    if (this.editingAsset && this.editingAsset.data && previousCustomerId && previousCustomerId !== customerId) {
      this.editingAsset.data.selectedDepotId = '';
      this.editingAsset.parentAssetId = '';
      console.log('Customer changed, clearing depot selection');
    }
  }

  // Handle depot selection for Location
  onLocationDepotChange(depotId: string): void {
    if (this.editingAsset) {
      this.editingAsset.parentAssetId = depotId;
    }
  }

  // Load all locations for Chargepoint edit
  loadLocations(): void {
    this.assetService.getAssets(0, 1000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allLocations = allAssets.filter(asset => asset.categoryName === 'Location');
          console.log('All locations loaded:', this.allLocations);
        },
        error: (error) => {
          console.error('Error loading locations:', error);
          this.allLocations = [];
        }
      });
  }

  // Load all chargepoints for EVSE edit
  loadChargepoints(): void {
    this.assetService.getAssets(0, 1000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allChargepoints = allAssets.filter(asset => asset.categoryName === 'Chargepoint');
          console.log('All chargepoints loaded:', this.allChargepoints);
        },
        error: (error) => {
          console.error('Error loading chargepoints:', error);
          this.allChargepoints = [];
        }
      });
  }

  // Load all fleets for Vehicle edit
  loadFleets(): void {
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allFleets = allAssets.filter(asset => asset.categoryName === 'Fleet');
          console.log('All fleets loaded for Vehicle edit:', {
            totalAssets: allAssets.length,
            totalFleets: this.allFleets.length,
            fleetsByCustomer: this.getFleetsByCustomerDebug()
          });
          
          // Warning if we're at the limit
          if (allAssets.length >= 2000) {
            console.warn('Vehicle edit: Fleet loading reached the 2000 asset limit. Some fleets may not be loaded. Consider implementing dedicated Fleet API.');
          }
        },
        error: (error) => {
          console.error('Error loading fleets for Vehicle edit:', error);
          this.allFleets = [];
        }
      });
  }

  // Debug helper to show fleet distribution by customer
  private getFleetsByCustomerDebug(): { [key: string]: number } {
    const distribution: { [key: string]: number } = {};
    this.allFleets.forEach(fleet => {
      const customerId = fleet.parentAssetId || 'No Parent';
      const customerName = this.customers.find(c => c.assetId === fleet.parentAssetId)?.name || customerId;
      distribution[customerName] = (distribution[customerName] || 0) + 1;
    });
    return distribution;
  }

  // Handle Vehicle customer change for hierarchy validation
  onVehicleCustomerChange(customerId: string): void {
    if (this.editingAsset && customerId) {
      this.editingAsset.data.selectedCustomerId = customerId;
      this.editingAsset.parentAssetId = ''; // Reset fleet selection
      
      // Find customer name for debugging
      const customerName = this.customers.find(c => c.assetId === customerId)?.name || 'Unknown';
      
      // Filter fleets by selected customer
      this.availableFleets = this.allFleets.filter(fleet => 
        fleet.parentAssetId === customerId
      );
      
      console.log('Vehicle customer changed to:', {
        customerId: customerId,
        customerName: customerName,
        totalFleets: this.allFleets.length,
        availableFleets: this.availableFleets.length,
        fleetNames: this.availableFleets.map(f => f.name)
      });
      
      // If no fleets found for this customer, provide additional debugging
      if (this.availableFleets.length === 0) {
        console.warn(`No fleets found for customer "${customerName}" (${customerId}). Checking all fleets for debugging:`, {
          allFleets: this.allFleets.map(f => ({
            name: f.name,
            assetId: f.assetId,
            parentAssetId: f.parentAssetId,
            parentName: this.customers.find(c => c.assetId === f.parentAssetId)?.name || 'Unknown Customer'
          }))
        });
      }
    } else {
      this.availableFleets = [];
    }
  }

  // Handle Vehicle fleet change for hierarchy validation
  onVehicleFleetChange(fleetId: string): void {
    if (this.editingAsset && fleetId) {
      // Update the parent asset ID to the selected fleet
      this.editingAsset.parentAssetId = fleetId;
      console.log('Vehicle fleet changed to:', fleetId);
    }
  }

  // Get customer name for Vehicle display
  getVehicleCustomerName(): string {
    if (this.asset?.parentAssetId) {
      // Find the fleet first
      const fleet = this.allFleets.find(f => f.assetId === this.asset?.parentAssetId);
      if (fleet && fleet.parentAssetId) {
        // Find the customer based on fleet's parent
        const customer = this.customers.find(c => c.assetId === fleet.parentAssetId);
        return customer ? customer.name : 'Unknown Customer';
      }
    }
    return 'N/A';
  }

  // Filter locations based on selected depot for Chargepoint edit
  onChargepointDepotChange(depotId: string): void {
    if (depotId) {
      this.availableLocations = this.allLocations.filter(location => location.parentAssetId === depotId);
    } else {
      this.availableLocations = [];
    }
    
    // Clear location selection when depot changes
    if (this.editingAsset && this.editingAsset.data) {
      this.editingAsset.data.selectedLocationId = '';
      this.editingAsset.parentAssetId = '';
    }
  }

  // Handle customer change for Chargepoint (affects depot and location)
  onChargepointCustomerChange(customerId: string): void {
    const previousCustomerId = this.editingAsset?.data?.selectedCustomerId;
    
    if (customerId) {
      this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === customerId);
    } else {
      this.availableDepots = [];
    }
    
    // Clear depot and location when customer changes
    if (this.editingAsset && this.editingAsset.data && previousCustomerId && previousCustomerId !== customerId) {
      this.editingAsset.data.selectedDepotId = '';
      this.editingAsset.data.selectedLocationId = '';
      this.editingAsset.parentAssetId = '';
      this.availableLocations = [];
      console.log('Chargepoint customer changed, clearing depot and location');
    }
  }

  // Handle location selection for Chargepoint
  onChargepointLocationChange(locationId: string): void {
    if (this.editingAsset) {
      this.editingAsset.parentAssetId = locationId;
    }
  }

  // EVSE hierarchy methods
  // Filter chargepoints based on selected location for EVSE edit
  onEvseLocationChange(locationId: string): void {
    if (locationId) {
      this.availableChargepoints = this.allChargepoints.filter(chargepoint => chargepoint.parentAssetId === locationId);
    } else {
      this.availableChargepoints = [];
    }
    
    // Clear chargepoint selection when location changes
    if (this.editingAsset && this.editingAsset.data) {
      this.editingAsset.data.selectedChargepointId = '';
      this.editingAsset.parentAssetId = '';
    }
  }

  // Handle customer change for EVSE (affects depot, location and chargepoint)
  onEvseCustomerChange(customerId: string): void {
    const previousCustomerId = this.editingAsset?.data?.selectedCustomerId;
    
    if (customerId) {
      this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === customerId);
    } else {
      this.availableDepots = [];
    }
    
    // Clear depot, location and chargepoint when customer changes
    if (this.editingAsset && this.editingAsset.data && previousCustomerId && previousCustomerId !== customerId) {
      this.editingAsset.data.selectedDepotId = '';
      this.editingAsset.data.selectedLocationId = '';
      this.editingAsset.data.selectedChargepointId = '';
      this.editingAsset.parentAssetId = '';
      this.availableLocations = [];
      this.availableChargepoints = [];
      console.log('EVSE customer changed, clearing depot, location and chargepoint');
    }
  }

  // Handle depot change for EVSE (affects location and chargepoint)
  onEvseDepotChange(depotId: string): void {
    if (depotId) {
      this.availableLocations = this.allLocations.filter(location => location.parentAssetId === depotId);
    } else {
      this.availableLocations = [];
    }
    
    // Clear location and chargepoint when depot changes
    if (this.editingAsset && this.editingAsset.data) {
      this.editingAsset.data.selectedLocationId = '';
      this.editingAsset.data.selectedChargepointId = '';
      this.editingAsset.parentAssetId = '';
      this.availableChargepoints = [];
    }
  }

  // Handle chargepoint selection for EVSE
  onEvseChargepointChange(chargepointId: string): void {
    if (this.editingAsset) {
      this.editingAsset.parentAssetId = chargepointId;
    }
  }

  // Fleet-specific methods
  onFleetCustomerChange(customerId: string): void {
    console.log('onFleetCustomerChange called with:', customerId);
    console.log('allDepots loaded?', this.allDepots.length, 'depots');
    console.log('Looking for Ontario depot a521ca2e in allDepots:', this.allDepots.find(d => d.assetId === 'a521ca2e'));
    
    if (this.editingAsset && customerId) {
      // Update customer selection and reset depot
      this.editingAsset.data.selectedCustomerId = customerId;
      this.editingAsset.data.primaryDepot = '';
      this.editingAsset.parentAssetId = customerId;
      
      // Filter depots by selected customer
      const filteredDepots = this.allDepots.filter(depot => 
        depot.parentAssetId === customerId
      );
      
      console.log('Filtering depots for customer:', {
        customerId: customerId,
        customerName: this.customers.find(c => c.assetId === customerId)?.name,
        allDepots: this.allDepots.length,
        filteredDepotsCount: filteredDepots.length,
        allDepotsWithParents: this.allDepots.map(d => ({name: d.name, id: d.assetId, parentId: d.parentAssetId})),
        filteredDepots: filteredDepots.map(d => ({name: d.name, id: d.assetId, parentId: d.parentAssetId}))
      });
      
      // Update available depots - if no depots found, keep empty list
      this.availableDepots = filteredDepots;
      
      if (this.availableDepots.length === 0) {
        console.warn('No depots found for customer', customerId, 'depot dropdown will be empty');
      }
      
      console.log('Final available depots:', this.availableDepots.map(d => ({name: d.name, id: d.assetId})));
      
      // Force change detection to ensure UI updates
      setTimeout(() => {
        console.log('Delayed check - available depots:', this.availableDepots.length);
      }, 100);
    } else {
      console.warn('onFleetCustomerChange: No editingAsset or customerId');
    }
  }

  onFleetCountryChange(country: string): void {
    if (this.editingAsset) {
      this.editingAsset.data.country = country;
      // Clear state when country changes
      this.editingAsset.data.state = '';
    }
  }

  getCountryName(countryCode: string): string {
    const country = this.countryOptions.find(c => c.value === countryCode);
    return country ? country.label : countryCode;
  }

  getStateName(countryCode: string, stateCode: string): string {
    if (!countryCode || !stateCode) return stateCode;
    const states = this.stateOptions[countryCode] || [];
    const state = states.find(s => s.value === stateCode);
    return state ? state.label : stateCode;
  }

  getStateOptionsForCountry(countryCode: string): { label: string; value: string }[] {
    return countryCode ? (this.stateOptions[countryCode] || []) : [];
  }

  formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    // Basic phone formatting - can be enhanced
    return phone;
  }

  getFleetPhoneNumbers(): string[] {
    if (!this.editingAsset?.data?.phoneNos) {
      if (this.editingAsset?.data) {
        this.editingAsset.data.phoneNos = [];
      }
    }
    return this.editingAsset?.data?.phoneNos || [];
  }

  addFleetPhone(): void {
    if (this.editingAsset?.data) {
      if (!this.editingAsset.data.phoneNos) {
        this.editingAsset.data.phoneNos = [];
      }
      this.editingAsset.data.phoneNos.push('');
    }
  }

  removeFleetPhone(index: number): void {
    if (this.editingAsset?.data?.phoneNos) {
      this.editingAsset.data.phoneNos.splice(index, 1);
    }
  }

  isEmailInvalid(email: string): boolean {
    if (!email || email.trim() === '') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(email);
  }

  // Get parent asset name by ID
  getParentAssetNameById(parentAssetId: string): string {
    return this.parentAssetMap.get(parentAssetId) || parentAssetId;
  }

  loadChildAssets(): void {
    if (!this.asset) return;
    
    // Load all descendants (children, grandchildren, etc.) for this asset
    this.assetService.getAssetDescendants(this.asset.assetId)
      .subscribe({
        next: (descendants) => {
          this.childAssets = descendants || [];
          
          // Extract unique categories from descendant assets
          this.childCategories = [...new Set(this.childAssets.map(child => child.categoryName))];
          
          // Initialize filtered list
          this.filterChildAssets();
          
          console.log(`Found ${this.childAssets.length} descendant assets for ${this.asset!.name}`);
        },
        error: (error) => {
          console.error('Error loading descendant assets:', error);
          this.childAssets = [];
          this.filteredChildAssets = [];
          this.childCategories = [];
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/assets']);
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
      console.log('Copied to clipboard:', text);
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
      console.log('Fallback: Copied to clipboard');
    } catch (err) {
      console.error('Fallback: Unable to copy', err);
    }
    document.body.removeChild(textArea);
  }

  navigateToAsset(assetId: string): void {
    this.router.navigate(['/assets', assetId]);
  }

  editAsset(): void {
    // TODO: Implement edit functionality
    console.log('Edit asset functionality not yet implemented');
  }

  viewInHierarchy(): void {
    // Navigate to hierarchy view and expand to this asset
    this.router.navigate(['/hierarchy'], { 
      queryParams: { highlight: this.assetId } 
    });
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

  formatPhoneNumbers(phoneNos: any): string {
    if (!phoneNos) return '';
    
    if (Array.isArray(phoneNos)) {
      return phoneNos.map(phone => {
        if (typeof phone === 'object' && phone.countryCode && phone.number) {
          return `+${phone.countryCode} ${phone.number}`;
        }
        return phone.toString();
      }).join(', ');
    }
    
    if (typeof phoneNos === 'object' && phoneNos.countryCode && phoneNos.number) {
      return `+${phoneNos.countryCode} ${phoneNos.number}`;
    }
    
    return phoneNos.toString();
  }

  formatAssetLinks(assetLinks: any): string {
    if (!assetLinks || Object.keys(assetLinks).length === 0) {
      return '';
    }
    
    return Object.keys(assetLinks).map(key => `${key}: ${assetLinks[key]}`).join(', ');
  }

  getParentAssetName(): string {
    // This would ideally come from a service call or be pre-loaded
    // For now, returning empty string to show the asset ID
    return '';
  }

  // Handle country change to update available states and timezone
  onCountryChange(countryCode: string): void {
    if (countryCode && this.stateOptions[countryCode]) {
      this.availableStates = this.stateOptions[countryCode];
    } else {
      this.availableStates = [];
    }
    
    // Clear state selection when country changes
    if (this.editingAsset && this.editingAsset.data) {
      this.editingAsset.data.state = '';
      
      // Auto-select the most common timezone for the country
      const defaultTimezone = this.getDefaultTimezoneForCountry(countryCode);
      if (defaultTimezone) {
        this.editingAsset.data.timezone = defaultTimezone;
      }
    }
  }

  // Get filtered timezones based on selected country
  getFilteredTimezones(): { label: string; value: string; country: string }[] {
    if (!this.editingAsset?.data?.country) {
      return this.timezoneOptions; // Show all if no country selected
    }
    return this.timezoneOptions.filter(tz => tz.country === this.editingAsset!.data.country);
  }

  // Get default timezone for a country
  getDefaultTimezoneForCountry(countryCode: string): string | null {
    const defaultTimezones: { [key: string]: string } = {
      'US': 'America/New_York', // Eastern Time (most populated)
      'CA': 'America/Toronto',  // Eastern Time (most populated)
      'MX': 'America/Mexico_City' // Central Time (most populated)
    };
    return defaultTimezones[countryCode] || null;
  }

  // Edit mode methods
  enableEditMode(): void {
    if (this.asset && (this.asset.categoryName === 'Customer' || this.asset.categoryName === 'Depot' || this.asset.categoryName === 'Location' || this.asset.categoryName === 'Chargepoint' || this.asset.categoryName === 'EVSE' || this.asset.categoryName === 'Fleet' || this.asset.categoryName === 'Vehicle')) {
      this.isEditMode = true;
      // Create a deep copy of the asset for editing
      this.editingAsset = JSON.parse(JSON.stringify(this.asset));
      // Ensure data object exists
      if (!this.editingAsset!.data) {
        this.editingAsset!.data = {};
      }
      
      // For Chargepoint and EVSE assets, handle commissioning date conversion
      if (this.asset.categoryName === 'Chargepoint' || this.asset.categoryName === 'EVSE') {
        const dateValue = this.editingAsset!.data.commissioningDate;
        
        if (dateValue) {
          try {
            // Handle different date formats that might come from API
            if (typeof dateValue === 'string') {
              const parsedDate = new Date(dateValue);
              // Check if the parsed date is valid
              if (!isNaN(parsedDate.getTime())) {
                this.editingAsset!.data.commissioningDate = parsedDate;
                console.log('Converted commissioning date:', dateValue, 'to', this.editingAsset!.data.commissioningDate);
              } else {
                console.warn('Invalid date format:', dateValue);
                this.editingAsset!.data.commissioningDate = null;
              }
            } else if (dateValue instanceof Date) {
              // Already a Date object, keep it as is
              console.log('Commissioning date is already a Date object:', dateValue);
            } else {
              console.warn('Unexpected date value type:', typeof dateValue, dateValue);
              this.editingAsset!.data.commissioningDate = null;
            }
          } catch (error) {
            console.error('Error converting commissioning date:', error);
            this.editingAsset!.data.commissioningDate = null;
          }
        } else {
          // Initialize as null if no date value exists
          this.editingAsset!.data.commissioningDate = null;
        }
      }
      
      // Initialize available states based on current country
      this.onCountryChange(this.editingAsset!.data.country);
      
      // For Location assets, initialize customer-depot hierarchy
      if (this.asset.categoryName === 'Location') {
        this.initializeLocationHierarchy();
      }
      
      // For Chargepoint assets, initialize customer-depot-location hierarchy
      if (this.asset.categoryName === 'Chargepoint') {
        this.initializeChargepointHierarchy();
      }
      
      // For EVSE assets, initialize customer-depot-location-chargepoint hierarchy
      if (this.asset.categoryName === 'EVSE') {
        this.initializeEvseHierarchy();
        // Initialize connectors array if it doesn't exist
        if (!this.editingAsset!.data.connectors) {
          this.editingAsset!.data.connectors = [];
        }
      }
      
      // For Fleet assets, initialize customer-depot hierarchy
      if (this.asset.categoryName === 'Fleet') {
        this.initializeFleetHierarchy();
        // Initialize phone numbers array if it doesn't exist
        if (!this.editingAsset!.data.phoneNos) {
          this.editingAsset!.data.phoneNos = [];
        }
      }
      
      // For Vehicle assets, initialize fleet hierarchy and handle date conversions
      if (this.asset.categoryName === 'Vehicle') {
        this.initializeVehicleHierarchy();
        // Handle vehicle-specific date conversions
        this.convertVehicleDates();
      }
    }
  }

  // Initialize customer-depot hierarchy for Location edit
  initializeLocationHierarchy(): void {
    if (this.editingAsset?.parentAssetId) {
      // Find the current depot
      const currentDepot = this.allDepots.find(depot => depot.assetId === this.editingAsset!.parentAssetId);
      if (currentDepot && currentDepot.parentAssetId) {
        // Set the customer ID
        this.editingAsset!.data.selectedCustomerId = currentDepot.parentAssetId;
        
        // Filter depots based on the customer (but don't clear depot selection)
        this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === currentDepot.parentAssetId);
        
        // Preserve the current depot selection
        this.editingAsset!.data.selectedDepotId = this.editingAsset!.parentAssetId;
        
        console.log('Location hierarchy initialized:', {
          customer: currentDepot.parentAssetId,
          depot: this.editingAsset!.parentAssetId,
          availableDepots: this.availableDepots.length
        });
      }
    }
  }

  // Initialize customer-depot-location hierarchy for Chargepoint edit
  initializeChargepointHierarchy(): void {
    if (this.editingAsset?.parentAssetId) {
      // Find the current location (parent)
      const currentLocation = this.allLocations.find(location => location.assetId === this.editingAsset!.parentAssetId);
      if (currentLocation && currentLocation.parentAssetId) {
        // Find the current depot (grandparent)
        const currentDepot = this.allDepots.find(depot => depot.assetId === currentLocation.parentAssetId);
        if (currentDepot && currentDepot.parentAssetId) {
          // Set the customer ID (great-grandparent)
          this.editingAsset!.data.selectedCustomerId = currentDepot.parentAssetId;
          
          // Filter depots based on customer
          this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === currentDepot.parentAssetId);
          
          // Set and filter locations based on depot
          this.editingAsset!.data.selectedDepotId = currentDepot.assetId;
          this.availableLocations = this.allLocations.filter(location => location.parentAssetId === currentDepot.assetId);
          
          // Preserve the current location selection
          this.editingAsset!.data.selectedLocationId = this.editingAsset!.parentAssetId;
          
          console.log('Chargepoint hierarchy initialized:', {
            customer: currentDepot.parentAssetId,
            depot: currentDepot.assetId,
            location: this.editingAsset!.parentAssetId,
            availableDepots: this.availableDepots.length,
            availableLocations: this.availableLocations.length
          });
        }
      }
    }
  }

  // Initialize customer-depot-location-chargepoint hierarchy for EVSE edit
  initializeEvseHierarchy(): void {
    if (this.editingAsset?.parentAssetId) {
      // Find the current chargepoint (parent)
      const currentChargepoint = this.allChargepoints.find(chargepoint => chargepoint.assetId === this.editingAsset!.parentAssetId);
      if (currentChargepoint && currentChargepoint.parentAssetId) {
        // Find the current location (grandparent)
        const currentLocation = this.allLocations.find(location => location.assetId === currentChargepoint.parentAssetId);
        if (currentLocation && currentLocation.parentAssetId) {
          // Find the current depot (great-grandparent)
          const currentDepot = this.allDepots.find(depot => depot.assetId === currentLocation.parentAssetId);
          if (currentDepot && currentDepot.parentAssetId) {
            // Set the customer ID (great-great-grandparent)
            this.editingAsset!.data.selectedCustomerId = currentDepot.parentAssetId;
            
            // Filter depots based on customer
            this.availableDepots = this.allDepots.filter(depot => depot.parentAssetId === currentDepot.parentAssetId);
            
            // Set and filter locations based on depot
            this.editingAsset!.data.selectedDepotId = currentDepot.assetId;
            this.availableLocations = this.allLocations.filter(location => location.parentAssetId === currentDepot.assetId);
            
            // Set and filter chargepoints based on location
            this.editingAsset!.data.selectedLocationId = currentLocation.assetId;
            this.availableChargepoints = this.allChargepoints.filter(chargepoint => chargepoint.parentAssetId === currentLocation.assetId);
            
            // Preserve the current chargepoint selection
            this.editingAsset!.data.selectedChargepointId = this.editingAsset!.parentAssetId;
            
            console.log('EVSE hierarchy initialized:', {
              customer: currentDepot.parentAssetId,
              depot: currentDepot.assetId,
              location: currentLocation.assetId,
              chargepoint: this.editingAsset!.parentAssetId,
              availableDepots: this.availableDepots.length,
              availableLocations: this.availableLocations.length,
              availableChargepoints: this.availableChargepoints.length
            });
          }
        }
      }
    }
  }

  // Initialize customer-depot hierarchy for Fleet edit
  initializeFleetHierarchy(): void {
    if (this.editingAsset?.parentAssetId) {
      // Fleet is a child of Customer, so parentAssetId is the customer ID
      this.editingAsset.data.selectedCustomerId = this.editingAsset.parentAssetId;
      
      // Filter depots based on the selected customer
      this.availableDepots = this.allDepots.filter(depot => 
        depot.parentAssetId === this.editingAsset!.parentAssetId
      );
      
      // If no depots found for this customer, keep empty list
      if (this.availableDepots.length === 0) {
        console.warn('No depots found for Fleet customer', this.editingAsset.parentAssetId, 'depot dropdown will be empty');
      }
      
      console.log('Fleet hierarchy initialized:', {
        customer: this.editingAsset.parentAssetId,
        customerName: this.customers.find(c => c.assetId === this.editingAsset!.parentAssetId)?.name,
        allDepots: this.allDepots.length,
        availableDepots: this.availableDepots.length,
        currentPrimaryDepot: this.editingAsset.data.primaryDepot
      });
    } else {
      // If no parent is set, make sure we still have access to all depots for selection
      console.log('No parentAssetId found for Fleet, enabling all depots');
      this.availableDepots = [...this.allDepots];
    }
  }

  // Initialize customer-fleet hierarchy for Vehicle edit
  initializeVehicleHierarchy(): void {
    if (this.editingAsset?.parentAssetId) {
      // Vehicle is a child of Fleet, so parentAssetId is the fleet ID
      const currentFleet = this.allFleets.find(fleet => fleet.assetId === this.editingAsset!.parentAssetId);
      if (currentFleet && currentFleet.parentAssetId) {
        // Set the customer ID (fleet's parent)
        this.editingAsset.data.selectedCustomerId = currentFleet.parentAssetId;
        
        // Filter fleets based on the customer
        this.availableFleets = this.allFleets.filter(fleet => 
          fleet.parentAssetId === currentFleet.parentAssetId
        );
        
        console.log('Vehicle hierarchy initialized:', {
          customer: currentFleet.parentAssetId,
          customerName: this.customers.find(c => c.assetId === currentFleet.parentAssetId)?.name,
          fleet: this.editingAsset.parentAssetId,
          fleetName: currentFleet.name,
          allFleets: this.allFleets.length,
          availableFleets: this.availableFleets.length,
          availableFleetNames: this.availableFleets.map(f => f.name)
        });
      } else {
        // If no parent fleet is found, enable all fleets for selection
        console.log('No parentAssetId found for Vehicle, enabling all fleets');
        this.availableFleets = [...this.allFleets];
      }
    } else {
      // If no parent is set, make sure we still have access to all fleets for selection
      console.log('No parentAssetId found for Vehicle, enabling all fleets');
      this.availableFleets = [...this.allFleets];
    }
  }

  // Convert Vehicle date fields from string to Date objects for date pickers
  convertVehicleDates(): void {
    if (this.editingAsset?.data) {
      // Handle vehicleProductionMonthYearDate
      const productionDate = this.editingAsset.data.vehicleProductionMonthYearDate;
      if (productionDate && typeof productionDate === 'string') {
        try {
          const parsedDate = new Date(productionDate);
          if (!isNaN(parsedDate.getTime())) {
            this.editingAsset.data.vehicleProductionMonthYearDate = parsedDate;
            console.log('Converted vehicle production date:', productionDate, 'to', this.editingAsset.data.vehicleProductionMonthYearDate);
          } else {
            console.warn('Invalid vehicle production date format:', productionDate);
            this.editingAsset.data.vehicleProductionMonthYearDate = null;
          }
        } catch (error) {
          console.error('Error converting vehicle production date:', error);
          this.editingAsset.data.vehicleProductionMonthYearDate = null;
        }
      }

      // Handle commissioningDate
      const commissioningDate = this.editingAsset.data.commissioningDate;
      if (commissioningDate && typeof commissioningDate === 'string') {
        try {
          const parsedDate = new Date(commissioningDate);
          if (!isNaN(parsedDate.getTime())) {
            this.editingAsset.data.commissioningDate = parsedDate;
            console.log('Converted vehicle commissioning date:', commissioningDate, 'to', this.editingAsset.data.commissioningDate);
          } else {
            console.warn('Invalid vehicle commissioning date format:', commissioningDate);
            this.editingAsset.data.commissioningDate = null;
          }
        } catch (error) {
          console.error('Error converting vehicle commissioning date:', error);
          this.editingAsset.data.commissioningDate = null;
        }
      }
    }
  }

  cancelEdit(): void {
    this.isEditMode = false;
    this.editingAsset = null;
  }

  saveAsset(): void {
    if (!this.editingAsset || !this.asset) return;
    
    // Validate Fleet-specific fields before saving
    if (this.asset.categoryName === 'Fleet') {
      const errors: string[] = [];
      
      // Validate email fields
      if (this.editingAsset.data.email && this.isEmailInvalid(this.editingAsset.data.email)) {
        errors.push('Main email address is invalid');
      }
      if (this.editingAsset.data.primaryContactEmail && this.isEmailInvalid(this.editingAsset.data.primaryContactEmail)) {
        errors.push('Primary contact email is invalid');
      }
      if (this.editingAsset.data.secondaryContactEmail && this.isEmailInvalid(this.editingAsset.data.secondaryContactEmail)) {
        errors.push('Secondary contact email is invalid');
      }
      
      // Validate required fields
      if (!this.editingAsset.name || this.editingAsset.name.trim() === '') {
        errors.push('Fleet name is required');
      }
      
      if (!this.editingAsset.data.selectedCustomerId) {
        errors.push('Customer selection is required');
      }
      
      if (errors.length > 0) {
        alert('Please fix the following errors before saving:\n' + errors.join('\n'));
        return;
      }
    }
    
    // Validate Vehicle-specific fields before saving
    if (this.asset.categoryName === 'Vehicle') {
      const errors: string[] = [];
      
      // Validate required fields
      if (!this.editingAsset.name || this.editingAsset.name.trim() === '') {
        errors.push('Vehicle name is required');
      }
      if (!this.editingAsset.data.vin || this.editingAsset.data.vin.trim() === '') {
        errors.push('VIN is required');
      }
      if (!this.editingAsset.data.licensePlate || this.editingAsset.data.licensePlate.trim() === '') {
        errors.push('License Plate is required');
      }
      if (!this.editingAsset.data.selectedCustomerId) {
        errors.push('Customer selection is required');
      }
      if (!this.editingAsset.parentAssetId) {
        errors.push('Fleet selection is required');
      }
      
      if (errors.length > 0) {
        alert('Please fix the following errors before saving:\n' + errors.join('\n'));
        return;
      }
    }
    
    this.saving = true;
    
    // Prepare asset data for saving
    const assetToSave = { ...this.editingAsset };
    assetToSave.data = { ...this.editingAsset!.data };
    
    // For Chargepoint and EVSE assets, convert Date object back to string format for API
    if (this.asset.categoryName === 'Chargepoint' || this.asset.categoryName === 'EVSE') {
      const commissioningDate = this.editingAsset!.data.commissioningDate;
      if (commissioningDate instanceof Date && !isNaN(commissioningDate.getTime())) {
        assetToSave.data.commissioningDate = commissioningDate.toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
        console.log('Converted date for saving:', assetToSave.data.commissioningDate);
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
    
    // For Vehicle assets, convert Date objects back to string format for API
    if (this.asset.categoryName === 'Vehicle') {
      // Handle vehicleProductionMonthYearDate
      const productionDate = this.editingAsset!.data.vehicleProductionMonthYearDate;
      if (productionDate instanceof Date && !isNaN(productionDate.getTime())) {
        assetToSave.data.vehicleProductionMonthYearDate = productionDate.toISOString().split('T')[0];
        console.log('Converted vehicle production date for saving:', assetToSave.data.vehicleProductionMonthYearDate);
      } else if (productionDate === null || productionDate === undefined) {
        assetToSave.data.vehicleProductionMonthYearDate = null;
      }

      // Handle commissioningDate
      const commissioningDate = this.editingAsset!.data.commissioningDate;
      if (commissioningDate instanceof Date && !isNaN(commissioningDate.getTime())) {
        assetToSave.data.commissioningDate = commissioningDate.toISOString().split('T')[0];
        console.log('Converted vehicle commissioning date for saving:', assetToSave.data.commissioningDate);
      } else if (commissioningDate === null || commissioningDate === undefined) {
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
          console.log('Asset updated successfully');
        },
        error: (error) => {
          console.error('Error updating asset:', error);
          this.saving = false;
          // Could add user notification here
        }
      });
  }

  isCustomerAsset(): boolean {
    return this.asset?.categoryName === 'Customer';
  }
  
  isDepotAsset(): boolean {
    return this.asset?.categoryName === 'Depot';
  }
  
  isEditableAsset(): boolean {
    return this.asset?.categoryName === 'Customer' || this.asset?.categoryName === 'Depot' || this.asset?.categoryName === 'Location' || this.asset?.categoryName === 'Chargepoint' || this.asset?.categoryName === 'EVSE' || this.asset?.categoryName === 'Fleet' || this.asset?.categoryName === 'Vehicle';
  }
  
  isLocationAsset(): boolean {
    return this.asset?.categoryName === 'Location';
  }
  
  isChargepointAsset(): boolean {
    return this.asset?.categoryName === 'Chargepoint';
  }
  
  isEvseAsset(): boolean {
    return this.asset?.categoryName === 'EVSE';
  }

  // Get customer name for Location (grandparent)
  getCustomerNameForLocation(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the depot (parent)
    const depot = this.allDepots.find(d => d.assetId === this.asset!.parentAssetId);
    if (!depot?.parentAssetId) return 'N/A';
    
    // Find the customer (grandparent)
    const customer = this.customers.find(c => c.assetId === depot.parentAssetId);
    return customer?.name || 'N/A';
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

  // Get hierarchy names for EVSE (5-level hierarchy)
  getCustomerNameForEvse(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the chargepoint (parent)
    const chargepoint = this.allChargepoints.find(c => c.assetId === this.asset!.parentAssetId);
    if (!chargepoint?.parentAssetId) return 'N/A';
    
    // Find the location (grandparent)
    const location = this.allLocations.find(l => l.assetId === chargepoint.parentAssetId);
    if (!location?.parentAssetId) return 'N/A';
    
    // Find the depot (great-grandparent)
    const depot = this.allDepots.find(d => d.assetId === location.parentAssetId);
    if (!depot?.parentAssetId) return 'N/A';
    
    // Find the customer (great-great-grandparent)
    const customer = this.customers.find(c => c.assetId === depot.parentAssetId);
    return customer?.name || 'N/A';
  }

  getDepotNameForEvse(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the chargepoint (parent)
    const chargepoint = this.allChargepoints.find(c => c.assetId === this.asset!.parentAssetId);
    if (!chargepoint?.parentAssetId) return 'N/A';
    
    // Find the location (grandparent)
    const location = this.allLocations.find(l => l.assetId === chargepoint.parentAssetId);
    if (!location?.parentAssetId) return 'N/A';
    
    // Find the depot (great-grandparent)
    const depot = this.allDepots.find(d => d.assetId === location.parentAssetId);
    return depot?.name || 'N/A';
  }

  getLocationNameForEvse(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the chargepoint (parent)
    const chargepoint = this.allChargepoints.find(c => c.assetId === this.asset!.parentAssetId);
    if (!chargepoint?.parentAssetId) return 'N/A';
    
    // Find the location (grandparent)
    const location = this.allLocations.find(l => l.assetId === chargepoint.parentAssetId);
    return location?.name || 'N/A';
  }

  getChargepointNameForEvse(): string {
    if (!this.asset?.parentAssetId) return 'N/A';
    
    // Find the chargepoint (parent)
    const chargepoint = this.allChargepoints.find(c => c.assetId === this.asset!.parentAssetId);
    return chargepoint?.name || 'N/A';
  }

  // Connector management methods
  openAddConnectorModal(): void {
    this.isEditingConnector = false;
    this.editingConnectorIndex = -1;
    this.connectorForm = {
      id: '',
      serialNo: '',
      connectorFormat: '',
      connectorType: '',
      pluginType: '',
      parkingSpace: '',
      parkingSpaceId: ''
    };
    this.isConnectorModalVisible = true;
  }

  openEditConnectorModal(connector: any, index: number): void {
    this.isEditingConnector = true;
    this.editingConnectorIndex = index;
    this.connectorForm = { ...connector }; // Create a copy
    this.isConnectorModalVisible = true;
  }

  closeConnectorModal(): void {
    this.isConnectorModalVisible = false;
    this.connectorForm = {};
    this.editingConnectorIndex = -1;
    this.isEditingConnector = false;
  }

  saveConnector(): void {
    console.log('saveConnector called', this.connectorForm);
    
    if (!this.validateConnectorForm()) {
      console.log('Validation failed');
      return;
    }

    console.log('Validation passed, proceeding with save');

    // Ensure we have editingAsset initialized
    if (!this.editingAsset) {
      // If not in edit mode, create editingAsset from current asset
      this.editingAsset = JSON.parse(JSON.stringify(this.asset));
      if (!this.editingAsset!.data) {
        this.editingAsset!.data = {};
      }
      console.log('Created editingAsset for connectors');
    }

    // Initialize connectors array if it doesn't exist
    if (!this.editingAsset!.data.connectors) {
      this.editingAsset!.data.connectors = [];
      console.log('Initialized connectors array');
    }

    if (this.isEditingConnector && this.editingConnectorIndex >= 0) {
      // Update existing connector
      this.editingAsset!.data.connectors[this.editingConnectorIndex] = { ...this.connectorForm };
      console.log('Updated existing connector at index', this.editingConnectorIndex);
    } else {
      // Add new connector
      this.editingAsset!.data.connectors.push({ ...this.connectorForm });
      console.log('Added new connector, total connectors:', this.editingAsset!.data.connectors.length);
    }

    // If we created editingAsset just for connectors, also update the main asset
    if (!this.isEditMode) {
      if (!this.asset!.data) {
        this.asset!.data = {};
      }
      this.asset!.data.connectors = this.editingAsset!.data.connectors;
      console.log('Updated main asset connectors');
    }

    this.closeConnectorModal();
    console.log('Modal closed');
    
    // Automatically save the asset to persist connectors
    this.saveAssetWithConnectors();
  }

  private saveAssetWithConnectors(): void {
    if (!this.asset) return;
    
    console.log('Auto-saving asset with connectors...');
    
    // Create a copy of the asset to save
    const assetToSave = { ...this.asset };
    assetToSave.data = { ...this.asset.data };
    
    // For EVSE assets, handle commissioning date if it exists
    if (this.asset.categoryName === 'EVSE' && assetToSave.data.commissioningDate) {
      const commissioningDate = assetToSave.data.commissioningDate;
      if (commissioningDate instanceof Date && !isNaN(commissioningDate.getTime())) {
        assetToSave.data.commissioningDate = commissioningDate.toISOString().split('T')[0];
      }
    }
    
    this.assetService.updateAsset(assetToSave.assetId, assetToSave)
      .subscribe({
        next: (updatedAsset) => {
          this.asset = updatedAsset;
          console.log('Asset with connectors saved successfully');
        },
        error: (error) => {
          console.error('Error saving asset with connectors:', error);
          alert('Failed to save connectors. Please try again.');
        }
      });
  }

  deleteConnector(index: number): void {
    // Show confirmation dialog
    const isConfirmed = confirm('Are you sure you want to delete this connector? This action cannot be undone.');
    
    if (isConfirmed) {
      // Ensure we have editingAsset initialized
      if (!this.editingAsset) {
        this.editingAsset = JSON.parse(JSON.stringify(this.asset));
        if (!this.editingAsset!.data) {
          this.editingAsset!.data = {};
        }
      }

      if (this.editingAsset!.data.connectors) {
        this.editingAsset!.data.connectors.splice(index, 1);
        
        // If not in edit mode, also update the main asset
        if (!this.isEditMode) {
          this.asset!.data.connectors = this.editingAsset!.data.connectors;
        }
        
        // Auto-save after deletion
        this.saveAssetWithConnectors();
      }
    }
  }

  validateConnectorForm(): boolean {
    console.log('Validating connector form:', this.connectorForm);
    
    if (!this.connectorForm.id || this.connectorForm.id.trim() === '') {
      alert('Connector ID is required');
      return false;
    }
    if (!this.connectorForm.connectorType || this.connectorForm.connectorType.trim() === '') {
      alert('Connector Type is required');
      return false;
    }
    
    console.log('Connector form validation passed');
    return true;
  }

  getConnectors(): any[] {
    // In edit mode, use editingAsset
    if (this.isEditMode && this.editingAsset?.data?.connectors) {
      return this.editingAsset.data.connectors;
    }
    // In view mode or if editingAsset has connectors, use the appropriate source
    if (this.editingAsset?.data?.connectors) {
      return this.editingAsset.data.connectors;
    }
    return this.asset?.data?.connectors || [];
  }

  // Delete current asset with confirmation and child validation
  deleteAsset(): void {
    if (!this.asset) return;

    // First check if asset has children
    this.assetService.getAssetDescendants(this.asset.assetId).subscribe({
      next: (descendants) => {
        const activeChildren = descendants.filter(child => !child.isDeleted);
        
        if (activeChildren.length > 0) {
          // Show error modal for assets with children
          this.modal.error({
            nzTitle: 'Cannot Delete Asset',
            nzContent: `
              <p>Asset "${this.asset!.name}" cannot be deleted because it has ${activeChildren.length} active child assets.</p>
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
              <p>Are you sure you want to delete the asset <strong>"${this.asset!.name}"</strong>?</p>
              <p><small>Asset ID: ${this.asset!.assetId}</small></p>
              <p><small>Category: ${this.asset!.categoryName}</small></p>
              <br/>
              <p><strong>This action cannot be undone.</strong></p>
            `,
            nzOkText: 'Delete',
            nzOkType: 'primary',
            nzOkDanger: true,
            nzCancelText: 'Cancel',
            nzWidth: 450,
            nzOnOk: () => this.performDelete(this.asset!)
          });
        }
      },
      error: (error) => {
        console.error('Error checking asset children:', error);
        this.message.error('Failed to check asset dependencies. Please try again.');
      }
    });
  }

  // Delete child asset from details view
  deleteChildAsset(childAsset: Asset): void {
    // First check if child asset has children
    this.assetService.getAssetDescendants(childAsset.assetId).subscribe({
      next: (descendants) => {
        const activeChildren = descendants.filter(child => !child.isDeleted);
        
        if (activeChildren.length > 0) {
          // Show error modal for assets with children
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
          // Show confirmation dialog for assets without children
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

  // Perform the actual delete operation for main asset
  private performDelete(asset: Asset): void {
    this.saving = true;
    this.assetService.deleteAsset(asset.assetId).subscribe({
      next: () => {
        this.message.success(`Asset "${asset.name}" has been deleted successfully.`);
        // Navigate back to assets list
        this.router.navigate(['/assets']);
      },
      error: (error) => {
        console.error('Error deleting asset:', error);
        this.saving = false;
        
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

  // Perform the actual delete operation for child asset
  private performChildDelete(childAsset: Asset): void {
    this.saving = true;
    this.assetService.deleteAsset(childAsset.assetId).subscribe({
      next: () => {
        this.message.success(`Asset "${childAsset.name}" has been deleted successfully.`);
        // Reload child assets to reflect changes
        this.loadChildAssets();
        this.saving = false;
      },
      error: (error) => {
        console.error('Error deleting child asset:', error);
        this.saving = false;
        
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