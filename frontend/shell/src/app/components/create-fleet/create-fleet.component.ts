import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-fleet',
  templateUrl: './create-fleet.component.html',
  styleUrls: ['./create-fleet.component.scss']
})
export class CreateFleetComponent implements OnInit {
  fleetName = '';
  selectedCustomerId = '';
  isTestAsset = false;
  
  // Address fields
  country = '';
  state = '';
  city = '';
  zipcode = '';
  phoneNos: string[] = [];
  email = '';
  
  // Contact Details fields
  primaryContactName = '';
  primaryContactEmail = '';
  primaryContactPhone = '';
  secondaryContactName = '';
  secondaryContactEmail = '';
  secondaryContactPhone = '';
  
  // Primary depot field
  primaryDepot = '';
  
  customers: Asset[] = [];
  availableDepots: Asset[] = [];
  allDepots: Asset[] = [];
  loadingCustomers = false;
  loadingDepots = false;
  saving = false;
  
  testAssetOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' }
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

  constructor(
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.loadDepots();
    // Initialize with empty phone number
    this.phoneNos = [''];
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.assetService.getCustomers()
      .subscribe({
        next: (customers: Asset[]) => {
          console.log('Customers loaded for Fleet creation:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers for Fleet creation:', error);
          this.loadingCustomers = false;
        }
      });
  }

  loadDepots(): void {
    this.loadingDepots = true;
    this.assetService.getAssets(0, 2000)
      .subscribe({
        next: (response) => {
          const allAssets = response.content || [];
          this.allDepots = allAssets.filter(asset => asset.categoryName === 'Depot');
          console.log('All depots loaded for Fleet creation:', this.allDepots.length);
          this.loadingDepots = false;
        },
        error: (error) => {
          console.error('Error loading depots for Fleet creation:', error);
          this.allDepots = [];
          this.loadingDepots = false;
        }
      });
  }

  onCustomerChange(customerId: string): void {
    console.log(`Fleet creation - Customer selection changed to: ${customerId}`);
    this.primaryDepot = ''; // Reset depot selection
    
    if (customerId) {
      // Filter depots by selected customer
      this.availableDepots = this.allDepots.filter(depot => 
        depot.parentAssetId === customerId
      );
      
      console.log('Available depots for customer:', {
        customerId: customerId,
        availableDepots: this.availableDepots.length,
        depots: this.availableDepots.map(d => d.name)
      });
    } else {
      this.availableDepots = [];
    }
  }

  onCountryChange(country: string): void {
    this.state = ''; // Reset state when country changes
  }

  getStateOptionsForCountry(countryCode: string): { label: string; value: string }[] {
    return countryCode ? (this.stateOptions[countryCode] || []) : [];
  }

  addPhoneNumber(): void {
    this.phoneNos.push('');
  }

  removePhoneNumber(index: number): void {
    if (this.phoneNos.length > 1) {
      this.phoneNos.splice(index, 1);
    }
  }

  isEmailInvalid(email: string): boolean {
    if (!email || email.trim() === '') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(email);
  }

  generateFleetId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  isFormValid(): boolean {
    // Validate required fields
    if (!this.fleetName.trim()) return false;
    if (!this.selectedCustomerId) return false;
    
    // Validate email fields if provided
    if (this.email && this.isEmailInvalid(this.email)) return false;
    if (this.primaryContactEmail && this.isEmailInvalid(this.primaryContactEmail)) return false;
    if (this.secondaryContactEmail && this.isEmailInvalid(this.secondaryContactEmail)) return false;
    
    return true;
  }

  onSave(): void {
    if (!this.isFormValid()) {
      console.error('Form is not valid');
      return;
    }

    this.saving = true;
    const fleetId = this.generateFleetId();

    // Clean up phone numbers (remove empty ones)
    const cleanPhoneNos = this.phoneNos.filter(phone => phone.trim() !== '');

    const newFleet: Partial<Asset> = {
      assetId: fleetId,
      name: this.fleetName.trim(),
      categoryName: 'Fleet',
      parentAssetId: this.selectedCustomerId, // Fleet is a child of Customer
      isTestAsset: this.isTestAsset,
      isDeleted: false,
      data: {
        selectedCustomerId: this.selectedCustomerId,
        primaryDepot: this.primaryDepot,
        country: this.country,
        state: this.state,
        city: this.city.trim(),
        zipcode: this.zipcode.trim(),
        phoneNos: cleanPhoneNos,
        email: this.email.trim(),
        primaryContactName: this.primaryContactName.trim(),
        primaryContactEmail: this.primaryContactEmail.trim(),
        primaryContactPhone: this.primaryContactPhone.trim(),
        secondaryContactName: this.secondaryContactName.trim(),
        secondaryContactEmail: this.secondaryContactEmail.trim(),
        secondaryContactPhone: this.secondaryContactPhone.trim()
      }
    };

    console.log('Creating Fleet with data:', newFleet);

    this.assetService.createAsset(newFleet)
      .subscribe({
        next: (createdFleet: Asset) => {
          console.log('Fleet created successfully:', createdFleet);
          this.saving = false;
          // Navigate back to assets list with refresh params
          this.router.navigate(['/assets'], { 
            queryParams: { 
              refresh: 'fleet', 
              created: createdFleet.assetId 
            } 
          });
        },
        error: (error: any) => {
          console.error('Error creating Fleet:', error);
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
}