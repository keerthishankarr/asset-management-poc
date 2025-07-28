import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-chargepoint',
  templateUrl: './create-chargepoint.component.html',
  styleUrls: ['./create-chargepoint.component.scss']
})
export class CreateChargepointComponent implements OnInit {
  chargepointName = '';
  selectedCustomerId = '';
  selectedDepotId = '';
  selectedLocationId = '';
  isTestAsset = false;
  manufacturer = '';
  model = '';
  type = '';
  OCPPURL = '';
  status = '';
  commissioningDate: Date | null = null;
  latitude: number | null = null;
  longitude: number | null = null;
  
  customers: Asset[] = [];
  depots: Asset[] = [];
  locations: Asset[] = [];
  loadingCustomers = false;
  loadingDepots = false;
  loadingLocations = false;
  saving = false;
  
  testAssetOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' }
  ];
  
  chargepointTypeOptions = [
    { label: 'AC', value: 'AC' },
    { label: 'DC', value: 'DC' }
  ];
  
  chargepointStatusOptions = [
    { label: 'Not Commissioned', value: 'Not Commissioned' },
    { label: 'Commissioned', value: 'Commissioned' },
    { label: 'Decommissioned', value: 'Decommissioned' }
  ];

  constructor(
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          console.log('Customers loaded for chargepoint creation:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers for chargepoint creation:', error);
          this.loadingCustomers = false;
        }
      });
  }

  onCustomerChange(customerId: string): void {
    console.log(`Customer selection changed to: ${customerId}`);
    this.selectedDepotId = ''; // Reset depot selection when customer changes
    this.selectedLocationId = ''; // Reset location selection when customer changes
    this.loadDepotsByCustomer(customerId);
  }

  loadDepotsByCustomer(customerId: string): void {
    if (!customerId) {
      console.log('No customer ID provided, clearing depots');
      this.depots = [];
      this.locations = [];
      return;
    }

    console.log(`Loading depots for customer ID: ${customerId}`);
    this.loadingDepots = true;
    this.assetService.getDepotsByCustomer(customerId)
      .subscribe({
        next: (depots: Asset[]) => {
          console.log(`Depots loaded for customer ${customerId}:`, depots);
          console.log(`Found ${depots.length} depots:`, depots.map(d => ({ id: d.assetId, name: d.name })));
          this.depots = depots;
          this.loadingDepots = false;
        },
        error: (error: any) => {
          console.error(`Error loading depots for customer ${customerId}:`, error);
          this.loadingDepots = false;
        }
      });
  }

  onDepotChange(depotId: string): void {
    console.log(`Depot selection changed to: ${depotId}`);
    this.selectedLocationId = ''; // Reset location selection when depot changes
    this.loadLocationsByDepot(depotId);
  }

  loadLocationsByDepot(depotId: string): void {
    if (!depotId) {
      console.log('No depot ID provided, clearing locations');
      this.locations = [];
      return;
    }

    console.log(`Loading locations for depot ID: ${depotId}`);
    this.loadingLocations = true;
    this.assetService.getLocationsByDepot(depotId)
      .subscribe({
        next: (locations: Asset[]) => {
          console.log(`Locations loaded for depot ${depotId}:`, locations);
          console.log(`Found ${locations.length} locations:`, locations.map(l => ({ id: l.assetId, name: l.name })));
          this.locations = locations;
          this.loadingLocations = false;
        },
        error: (error: any) => {
          console.error(`Error loading locations for depot ${depotId}:`, error);
          this.loadingLocations = false;
        }
      });
  }

  generateChargepointId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  isFormValid(): boolean {
    return !!(
      this.chargepointName.trim() &&
      this.selectedCustomerId.trim() &&
      this.selectedDepotId.trim() &&
      this.selectedLocationId.trim()
    );
  }

  onSave(): void {
    if (!this.isFormValid()) {
      console.error('Form is not valid');
      return;
    }

    this.saving = true;
    const chargepointId = this.generateChargepointId();

    const newChargepoint: Partial<Asset> = {
      assetId: chargepointId,
      name: this.chargepointName.trim(),
      categoryName: 'Chargepoint',
      parentAssetId: this.selectedLocationId, // Chargepoints are children of Locations
      isTestAsset: this.isTestAsset,
      isDeleted: false,
      data: {
        selectedCustomerId: this.selectedCustomerId,
        selectedDepotId: this.selectedDepotId,
        selectedLocationId: this.selectedLocationId,
        manufacturer: this.manufacturer.trim(),
        model: this.model.trim(),
        type: this.type,
        OCPPURL: this.OCPPURL.trim(),
        status: this.status,
        commissioningDate: this.commissioningDate ? this.commissioningDate.toISOString().split('T')[0] : null,
        latitude: this.latitude,
        longitude: this.longitude
      }
    };

    console.log('Creating chargepoint with data:', newChargepoint);

    this.assetService.createAsset(newChargepoint)
      .subscribe({
        next: (createdChargepoint: Asset) => {
          console.log('Chargepoint created successfully:', createdChargepoint);
          this.saving = false;
          // Navigate back to assets list with refresh params
          this.router.navigate(['/assets'], { 
            queryParams: { 
              refresh: 'chargepoint', 
              created: createdChargepoint.assetId 
            } 
          });
        },
        error: (error: any) => {
          console.error('Error creating chargepoint:', error);
          this.saving = false;
          // You could add user-friendly error handling here
        }
      });
  }

  onCancel(): void {
    this.router.navigate(['/assets']);
  }

  getCustomerName(customerId: string): string {
    const customer = this.customers.find(c => c.assetId === customerId);
    return customer ? customer.name : 'Unknown Customer';
  }

  getDepotName(depotId: string): string {
    const depot = this.depots.find(d => d.assetId === depotId);
    return depot ? depot.name : 'Unknown Depot';
  }

  getLocationName(locationId: string): string {
    const location = this.locations.find(l => l.assetId === locationId);
    return location ? location.name : 'Unknown Location';
  }
}