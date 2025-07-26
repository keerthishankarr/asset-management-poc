import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-depot',
  templateUrl: './create-depot.component.html',
  styleUrls: ['./create-depot.component.scss']
})
export class CreateDepotComponent implements OnInit {
  depotName = '';
  selectedCustomerId = '';
  isTestAsset = false;
  address = '';
  city = '';
  country = '';
  state = '';
  zipcode = '';
  phoneNumber = '';
  timezone = '';
  
  customers: Asset[] = [];
  loadingCustomers = false;
  saving = false;
  
  testAssetOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' }
  ];
  
  countryOptions = [
    { value: 'CA', label: 'Canada' },
    { value: 'US', label: 'United States' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'FR', label: 'France' },
    { value: 'DE', label: 'Germany' },
    { value: 'IT', label: 'Italy' },
    { value: 'ES', label: 'Spain' },
    { value: 'AU', label: 'Australia' },
    { value: 'JP', label: 'Japan' },
    { value: 'CN', label: 'China' },
    { value: 'IN', label: 'India' },
    { value: 'BR', label: 'Brazil' },
    { value: 'MX', label: 'Mexico' },
    { value: 'RU', label: 'Russia' },
    { value: 'ZA', label: 'South Africa' }
  ];

  availableStates: {value: string, label: string}[] = [];
  
  statesByCountry: {[key: string]: {value: string, label: string}[]} = {
    'CA': [
      { value: 'ON', label: 'Ontario' },
      { value: 'QC', label: 'Quebec' },
      { value: 'BC', label: 'British Columbia' },
      { value: 'AB', label: 'Alberta' },
      { value: 'MB', label: 'Manitoba' },
      { value: 'SK', label: 'Saskatchewan' },
      { value: 'NS', label: 'Nova Scotia' },
      { value: 'NB', label: 'New Brunswick' },
      { value: 'NL', label: 'Newfoundland and Labrador' },
      { value: 'PE', label: 'Prince Edward Island' },
      { value: 'NT', label: 'Northwest Territories' },
      { value: 'NU', label: 'Nunavut' },
      { value: 'YT', label: 'Yukon' }
    ],
    'US': [
      { value: 'AL', label: 'Alabama' },
      { value: 'AK', label: 'Alaska' },
      { value: 'AZ', label: 'Arizona' },
      { value: 'AR', label: 'Arkansas' },
      { value: 'CA', label: 'California' },
      { value: 'CO', label: 'Colorado' },
      { value: 'CT', label: 'Connecticut' },
      { value: 'DE', label: 'Delaware' },
      { value: 'FL', label: 'Florida' },
      { value: 'GA', label: 'Georgia' },
      { value: 'HI', label: 'Hawaii' },
      { value: 'ID', label: 'Idaho' },
      { value: 'IL', label: 'Illinois' },
      { value: 'IN', label: 'Indiana' },
      { value: 'IA', label: 'Iowa' },
      { value: 'KS', label: 'Kansas' },
      { value: 'KY', label: 'Kentucky' },
      { value: 'LA', label: 'Louisiana' },
      { value: 'ME', label: 'Maine' },
      { value: 'MD', label: 'Maryland' },
      { value: 'MA', label: 'Massachusetts' },
      { value: 'MI', label: 'Michigan' },
      { value: 'MN', label: 'Minnesota' },
      { value: 'MS', label: 'Mississippi' },
      { value: 'MO', label: 'Missouri' },
      { value: 'MT', label: 'Montana' },
      { value: 'NE', label: 'Nebraska' },
      { value: 'NV', label: 'Nevada' },
      { value: 'NH', label: 'New Hampshire' },
      { value: 'NJ', label: 'New Jersey' },
      { value: 'NM', label: 'New Mexico' },
      { value: 'NY', label: 'New York' },
      { value: 'NC', label: 'North Carolina' },
      { value: 'ND', label: 'North Dakota' },
      { value: 'OH', label: 'Ohio' },
      { value: 'OK', label: 'Oklahoma' },
      { value: 'OR', label: 'Oregon' },
      { value: 'PA', label: 'Pennsylvania' },
      { value: 'RI', label: 'Rhode Island' },
      { value: 'SC', label: 'South Carolina' },
      { value: 'SD', label: 'South Dakota' },
      { value: 'TN', label: 'Tennessee' },
      { value: 'TX', label: 'Texas' },
      { value: 'UT', label: 'Utah' },
      { value: 'VT', label: 'Vermont' },
      { value: 'VA', label: 'Virginia' },
      { value: 'WA', label: 'Washington' },
      { value: 'WV', label: 'West Virginia' },
      { value: 'WI', label: 'Wisconsin' },
      { value: 'WY', label: 'Wyoming' }
    ]
  };

  timezoneOptions = [
    { value: 'America/Toronto', label: 'America/Toronto (EST/EDT)' },
    { value: 'America/Vancouver', label: 'America/Vancouver (PST/PDT)' },
    { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
    { value: 'America/Chicago', label: 'America/Chicago (CST/CDT)' },
    { value: 'America/Denver', label: 'America/Denver (MST/MDT)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
    { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
    { value: 'Europe/Paris', label: 'Europe/Paris (CET/CEST)' },
    { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'Asia/Shanghai (CST)' },
    { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT)' },
    { value: 'UTC', label: 'UTC (Universal Coordinated Time)' }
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
          console.log('Customers loaded for depot creation:', customers);
          this.customers = customers;
          this.loadingCustomers = false;
        },
        error: (error: any) => {
          console.error('Error loading customers for depot creation:', error);
          this.loadingCustomers = false;
        }
      });
  }

  onCountryChange(country: string): void {
    this.availableStates = this.statesByCountry[country] || [];
    this.state = ''; // Reset state when country changes
  }

  generateDepotId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  isFormValid(): boolean {
    return !!(
      this.depotName.trim() &&
      this.selectedCustomerId.trim()
    );
  }

  onSave(): void {
    if (!this.isFormValid()) {
      console.error('Form is not valid');
      return;
    }

    this.saving = true;
    const depotId = this.generateDepotId();

    const newDepot: Partial<Asset> = {
      assetId: depotId,
      name: this.depotName.trim(),
      categoryName: 'Depot',
      parentAssetId: this.selectedCustomerId,
      isTestAsset: this.isTestAsset,
      isDeleted: false,
      data: {
        address1: this.address.trim(),
        city: this.city.trim(),
        country: this.country,
        state: this.state,
        zipcode: this.zipcode.trim(),
        phoneNos: this.phoneNumber.trim(),
        timezone: this.timezone
      }
    };

    console.log('Creating depot with data:', newDepot);

    this.assetService.createAsset(newDepot)
      .subscribe({
        next: (createdDepot: Asset) => {
          console.log('Depot created successfully:', createdDepot);
          this.saving = false;
          // Navigate back to assets list with refresh params
          this.router.navigate(['/assets'], { 
            queryParams: { 
              refresh: 'depot', 
              created: createdDepot.assetId 
            } 
          });
        },
        error: (error: any) => {
          console.error('Error creating depot:', error);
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