import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-evse',
  templateUrl: './create-evse.component.html',
  styleUrls: ['./create-evse.component.scss']
})
export class CreateEvseComponent implements OnInit {
  evseName = '';
  selectedCustomerId = '';
  selectedDepotId = '';
  selectedLocationId = '';
  selectedChargepointId = '';
  isTestAsset = false;
  
  // Details fields
  manufacturer = '';
  model = '';
  type = '';
  status = '';
  commissioningDate: Date | null = null;
  
  // Technical fields
  serialNo = '';
  firmwareVersion = '';
  charger_location_type = '';
  LCFS_FSE_ID = '';
  phases: number | null = null;
  authorizationState: boolean | null = null;
  
  // Configuration fields
  numberOfEVSE: number | null = null;
  noOfPowerBlocks: number | null = null;
  nominalVoltage: number | null = null;
  nominalCurrent: number | null = null;
  maxCurrent: number | null = null;
  efficiency: number | null = null;
  maxPower: number | null = null;
  powerFactor: number | null = null;
  powerBlockOutput: number | null = null;
  chargingRateUnit = '';
  ratedPowerKw: number | null = null;
  inputPowerMinimum: number | null = null;
  inputPowerMaximum: number | null = null;
  inputVoltageMinimum: number | null = null;
  inputVoltageMaximum: number | null = null;
  inputCurrentMinimum: number | null = null;
  inputCurrentMaximum: number | null = null;
  
  customers: Asset[] = [];
  depots: Asset[] = [];
  locations: Asset[] = [];
  chargepoints: Asset[] = [];
  loadingCustomers = false;
  loadingDepots = false;
  loadingLocations = false;
  loadingChargepoints = false;
  saving = false;
  
  testAssetOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' }
  ];
  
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
          console.log('Customers loaded for EVSE creation:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers for EVSE creation:', error);
          this.loadingCustomers = false;
        }
      });
  }

  onCustomerChange(customerId: string): void {
    console.log(`Customer selection changed to: ${customerId}`);
    this.selectedDepotId = '';
    this.selectedLocationId = '';
    this.selectedChargepointId = '';
    this.loadDepotsByCustomer(customerId);
  }

  loadDepotsByCustomer(customerId: string): void {
    if (!customerId) {
      console.log('No customer ID provided, clearing depots');
      this.depots = [];
      this.locations = [];
      this.chargepoints = [];
      return;
    }

    console.log(`Loading depots for customer ID: ${customerId}`);
    this.loadingDepots = true;
    this.assetService.getDepotsByCustomer(customerId)
      .subscribe({
        next: (depots: Asset[]) => {
          console.log(`Depots loaded for customer ${customerId}:`, depots);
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
    this.selectedLocationId = '';
    this.selectedChargepointId = '';
    this.loadLocationsByDepot(depotId);
  }

  loadLocationsByDepot(depotId: string): void {
    if (!depotId) {
      console.log('No depot ID provided, clearing locations');
      this.locations = [];
      this.chargepoints = [];
      return;
    }

    console.log(`Loading locations for depot ID: ${depotId}`);
    this.loadingLocations = true;
    this.assetService.getLocationsByDepot(depotId)
      .subscribe({
        next: (locations: Asset[]) => {
          console.log(`Locations loaded for depot ${depotId}:`, locations);
          this.locations = locations;
          this.loadingLocations = false;
        },
        error: (error: any) => {
          console.error(`Error loading locations for depot ${depotId}:`, error);
          this.loadingLocations = false;
        }
      });
  }

  onLocationChange(locationId: string): void {
    console.log(`Location selection changed to: ${locationId}`);
    this.selectedChargepointId = '';
    this.loadChargepointsByLocation(locationId);
  }

  loadChargepointsByLocation(locationId: string): void {
    if (!locationId) {
      console.log('No location ID provided, clearing chargepoints');
      this.chargepoints = [];
      return;
    }

    console.log(`Loading chargepoints for location ID: ${locationId}`);
    this.loadingChargepoints = true;
    this.assetService.getChargepointsByLocation(locationId)
      .subscribe({
        next: (chargepoints: Asset[]) => {
          console.log(`Chargepoints loaded for location ${locationId}:`, chargepoints);
          this.chargepoints = chargepoints;
          this.loadingChargepoints = false;
        },
        error: (error: any) => {
          console.error(`Error loading chargepoints for location ${locationId}:`, error);
          this.loadingChargepoints = false;
        }
      });
  }

  generateEvseId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  isFormValid(): boolean {
    return !!(
      this.evseName.trim() &&
      this.selectedCustomerId.trim() &&
      this.selectedDepotId.trim() &&
      this.selectedLocationId.trim() &&
      this.selectedChargepointId.trim()
    );
  }

  onSave(): void {
    if (!this.isFormValid()) {
      console.error('Form is not valid');
      return;
    }

    this.saving = true;
    const evseId = this.generateEvseId();

    const newEvse: Partial<Asset> = {
      assetId: evseId,
      name: this.evseName.trim(),
      categoryName: 'EVSE',
      parentAssetId: this.selectedChargepointId, // EVSEs are children of Chargepoints
      isTestAsset: this.isTestAsset,
      isDeleted: false,
      data: {
        selectedCustomerId: this.selectedCustomerId,
        selectedDepotId: this.selectedDepotId,
        selectedLocationId: this.selectedLocationId,
        selectedChargepointId: this.selectedChargepointId,
        manufacturer: this.manufacturer.trim(),
        model: this.model.trim(),
        type: this.type,
        status: this.status,
        commissioningDate: this.commissioningDate ? this.commissioningDate.toISOString().split('T')[0] : null,
        serialNo: this.serialNo.trim(),
        firmwareVersion: this.firmwareVersion.trim(),
        charger_location_type: this.charger_location_type.trim(),
        LCFS_FSE_ID: this.LCFS_FSE_ID.trim(),
        phases: this.phases,
        authorizationState: this.authorizationState,
        numberOfEVSE: this.numberOfEVSE,
        noOfPowerBlocks: this.noOfPowerBlocks,
        nominalVoltage: this.nominalVoltage,
        nominalCurrent: this.nominalCurrent,
        maxCurrent: this.maxCurrent,
        efficiency: this.efficiency,
        maxPower: this.maxPower,
        powerFactor: this.powerFactor,
        powerBlockOutput: this.powerBlockOutput,
        chargingRateUnit: this.chargingRateUnit,
        ratedPowerKw: this.ratedPowerKw,
        inputPowerMinimum: this.inputPowerMinimum,
        inputPowerMaximum: this.inputPowerMaximum,
        inputVoltageMinimum: this.inputVoltageMinimum,
        inputVoltageMaximum: this.inputVoltageMaximum,
        inputCurrentMinimum: this.inputCurrentMinimum,
        inputCurrentMaximum: this.inputCurrentMaximum
      }
    };

    console.log('Creating EVSE with data:', newEvse);

    this.assetService.createAsset(newEvse)
      .subscribe({
        next: (createdEvse: Asset) => {
          console.log('EVSE created successfully:', createdEvse);
          this.saving = false;
          // Navigate back to assets list with refresh params
          this.router.navigate(['/assets'], { 
            queryParams: { 
              refresh: 'evse', 
              created: createdEvse.assetId 
            } 
          });
        },
        error: (error: any) => {
          console.error('Error creating EVSE:', error);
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

  getChargepointName(chargepointId: string): string {
    const chargepoint = this.chargepoints.find(c => c.assetId === chargepointId);
    return chargepoint ? chargepoint.name : 'Unknown Chargepoint';
  }
}