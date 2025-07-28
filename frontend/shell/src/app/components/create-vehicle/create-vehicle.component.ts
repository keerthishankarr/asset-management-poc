import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-vehicle',
  templateUrl: './create-vehicle.component.html',
  styleUrls: ['./create-vehicle.component.scss']
})
export class CreateVehicleComponent implements OnInit {
  vehicleName = '';
  selectedCustomerId = '';
  selectedFleetId = '';
  isTestAsset = false;
  
  // Vehicle-specific fields
  vin = '';
  licensePlate = '';
  vehicleType = '';
  telemetryVendor = '';
  make = '';
  vehicleVendorModel = '';
  vehicleProductionMonthYearDate: Date | null = null;
  vehicleFirmwareVersion = '';
  commissioningDate: Date | null = null;
  consumptionFactor = '';
  lifecycleStatus = '';
  odometerReading = '';
  length = '';
  capacity = '';
  batteryCapacity = '';
  balancingSoC = '';
  balancingPower = '';
  balancingDuration = '';
  socketType = '';
  socketVariant = '';
  preConditioningEnabled = false;
  preConditioningType = '';
  preconditionPower = '';
  preconditionDuration = '';
  containerTemperature = '';
  chargeHysteresis = '';
  evccId = '';
  maxSoc = '';
  maxPower = '';
  maxCurrent = '';
  batteryCutOffVoltage = '';
  allowZeroPower = false;
  minACConnectionPower = '';
  minDCConnectionPower = '';
  minACConnectionCurrent = '';
  minDCConnectionCurrent = '';
  Home_Reimbursed = false;
  Depot_Managed = false;
  Cost_Center = '';
  
  customers: Asset[] = [];
  allFleets: Asset[] = [];
  availableFleets: Asset[] = [];
  loadingCustomers = false;
  loadingFleets = false;
  saving = false;
  
  testAssetOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' }
  ];
  
  statusOptions = [
    { label: 'Active', value: false },
    { label: 'Inactive', value: true }
  ];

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

  constructor(
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.loadFleets();
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          console.log('Customers loaded for Vehicle creation:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers for Vehicle creation:', error);
          this.loadingCustomers = false;
        }
      });
  }

  loadFleets(): void {
    this.loadingFleets = true;
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allFleets = allAssets.filter(asset => asset.categoryName === 'Fleet');
          console.log('All fleets loaded for Vehicle creation:', this.allFleets.length);
          this.loadingFleets = false;
        },
        error: (error) => {
          console.error('Error loading fleets for Vehicle creation:', error);
          this.allFleets = [];
          this.loadingFleets = false;
        }
      });
  }

  onCustomerChange(customerId: string): void {
    console.log(`Vehicle creation - Customer selection changed to: ${customerId}`);
    this.selectedFleetId = ''; // Reset fleet selection
    
    if (customerId) {
      // Filter fleets by selected customer
      this.availableFleets = this.allFleets.filter(fleet => 
        fleet.parentAssetId === customerId
      );
      
      console.log('Available fleets for customer:', {
        customerId: customerId,
        availableFleets: this.availableFleets.length,
        fleets: this.availableFleets.map(f => f.name)
      });
    } else {
      this.availableFleets = [];
    }
  }

  generateVehicleId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  isFormValid(): boolean {
    // Validate required fields
    if (!this.vehicleName.trim()) return false;
    if (!this.selectedCustomerId) return false;
    if (!this.selectedFleetId) return false;
    if (!this.vin.trim()) return false;
    if (!this.licensePlate.trim()) return false;
    
    return true;
  }

  onSave(): void {
    if (!this.isFormValid()) {
      console.error('Form is not valid');
      return;
    }

    this.saving = true;
    const vehicleId = this.generateVehicleId();

    const newVehicle: Partial<Asset> = {
      assetId: vehicleId,
      name: this.vehicleName.trim(),
      categoryName: 'Vehicle',
      parentAssetId: this.selectedFleetId, // Vehicle is a child of Fleet
      isTestAsset: this.isTestAsset,
      isDeleted: false,
      data: {
        selectedCustomerId: this.selectedCustomerId,
        selectedFleetId: this.selectedFleetId,
        vin: this.vin.trim(),
        licensePlate: this.licensePlate.trim(),
        vehicleType: this.vehicleType,
        telemetryVendor: this.telemetryVendor,
        make: this.make.trim(),
        vehicleVendorModel: this.vehicleVendorModel.trim(),
        vehicleProductionMonthYearDate: this.vehicleProductionMonthYearDate?.toISOString().split('T')[0] || null,
        vehicleFirmwareVersion: this.vehicleFirmwareVersion.trim(),
        commissioningDate: this.commissioningDate?.toISOString().split('T')[0] || null,
        consumptionFactor: this.consumptionFactor.trim(),
        lifecycleStatus: this.lifecycleStatus,
        odometerReading: this.odometerReading.trim(),
        length: this.length.trim(),
        capacity: this.capacity.trim(),
        batteryCapacity: this.batteryCapacity.trim(),
        balancingSoC: this.balancingSoC.trim(),
        balancingPower: this.balancingPower.trim(),
        balancingDuration: this.balancingDuration.trim(),
        socketType: this.socketType,
        socketVariant: this.socketVariant.trim(),
        preConditioningEnabled: this.preConditioningEnabled,
        preConditioningType: this.preConditioningType,
        preconditionPower: this.preconditionPower.trim(),
        preconditionDuration: this.preconditionDuration.trim(),
        containerTemperature: this.containerTemperature.trim(),
        chargeHysteresis: this.chargeHysteresis.trim(),
        evccId: this.evccId.trim(),
        maxSoc: this.maxSoc.trim(),
        maxPower: this.maxPower.trim(),
        maxCurrent: this.maxCurrent.trim(),
        batteryCutOffVoltage: this.batteryCutOffVoltage.trim(),
        allowZeroPower: this.allowZeroPower,
        minACConnectionPower: this.minACConnectionPower.trim(),
        minDCConnectionPower: this.minDCConnectionPower.trim(),
        minACConnectionCurrent: this.minACConnectionCurrent.trim(),
        minDCConnectionCurrent: this.minDCConnectionCurrent.trim(),
        Home_Reimbursed: this.Home_Reimbursed,
        Depot_Managed: this.Depot_Managed,
        Cost_Center: this.Cost_Center.trim()
      }
    };

    console.log('Creating Vehicle with data:', newVehicle);

    this.assetService.createAsset(newVehicle)
      .subscribe({
        next: (createdVehicle: Asset) => {
          console.log('Vehicle created successfully:', createdVehicle);
          this.saving = false;
          // Navigate back to assets list with refresh params
          this.router.navigate(['/assets'], { 
            queryParams: { 
              refresh: 'vehicle', 
              created: createdVehicle.assetId 
            } 
          });
        },
        error: (error: any) => {
          console.error('Error creating Vehicle:', error);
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

  getFleetName(fleetId: string): string {
    const fleet = this.availableFleets.find(f => f.assetId === fleetId);
    return fleet ? fleet.name : 'Unknown Fleet';
  }
}