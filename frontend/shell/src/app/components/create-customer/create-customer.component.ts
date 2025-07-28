import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';

@Component({
  selector: 'app-create-customer',
  templateUrl: './create-customer.component.html',
  styleUrls: ['./create-customer.component.scss']
})
export class CreateCustomerComponent implements OnInit {
  customerForm: any = {
    name: '',
    description: '',
    email: '',
    phoneNos: '',
    country: '',
    state: '',
    zipcode: '',
    assetLinks: '',
    isTestAsset: false,
    isDeleted: false
  };
  
  saving = false;
  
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
  
  constructor(
    private router: Router,
    private assetService: AssetService
  ) {}

  ngOnInit(): void {
    // Initialize with default country selection
    this.onCountryChange('US');
  }

  onCountryChange(countryCode: string): void {
    if (countryCode && this.stateOptions[countryCode]) {
      this.availableStates = this.stateOptions[countryCode];
    } else {
      this.availableStates = [];
    }
    
    // Clear state selection when country changes
    this.customerForm.state = '';
  }

  generateCustomerId(): string {
    // Generate UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  validateForm(): boolean {
    if (!this.customerForm.name || this.customerForm.name.trim() === '') {
      alert('Customer Name is required');
      return false;
    }
    
    if (this.customerForm.email && this.customerForm.email.trim() !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.customerForm.email)) {
        alert('Please enter a valid email address');
        return false;
      }
    }
    
    return true;
  }

  createCustomer(): void {
    if (!this.validateForm()) {
      return;
    }

    this.saving = true;

    // Generate unique customer ID
    const customerId = this.generateCustomerId();

    // Prepare customer asset data
    const customerAsset: any = {
      assetId: customerId,
      name: this.customerForm.name,
      categoryName: 'Customer',
      parentAssetId: null, // Root level asset
      isTestAsset: this.customerForm.isTestAsset,
      isDeleted: this.customerForm.isDeleted,
      data: {
        id: customerId,
        description: this.customerForm.description || '',
        email: this.customerForm.email || '',
        phoneNos: this.customerForm.phoneNos || '',
        country: this.customerForm.country || '',
        state: this.customerForm.state || '',
        zipcode: this.customerForm.zipcode || ''
      },
      assetLinks: this.customerForm.assetLinks ? JSON.parse(this.customerForm.assetLinks) : {}
    };

    // Create the customer asset
    this.assetService.createAsset(customerAsset)
      .subscribe({
        next: (createdAsset: Asset) => {
          console.log('Customer created successfully:', createdAsset);
          this.saving = false;
          // Navigate back to assets list with refresh parameter to update customer list
          this.router.navigate(['/assets'], { queryParams: { refresh: 'customers', created: createdAsset.assetId } });
        },
        error: (error) => {
          console.error('Error creating customer:', error);
          this.saving = false;
          alert('Failed to create customer. Please try again.');
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/assets'], { queryParams: { refresh: 'customers' } });
  }

  resetForm(): void {
    this.customerForm = {
      name: '',
      description: '',
      email: '',
      phoneNos: '',
      country: '',
      state: '',
      zipcode: '',
      assetLinks: '',
      isTestAsset: false,
      isDeleted: false
    };
    this.availableStates = [];
    this.onCountryChange('US');
  }
}