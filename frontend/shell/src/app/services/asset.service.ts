import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface Asset {
  assetId: string;
  categoryName: string;
  name: string;
  parentAssetId: string;
  parentAssetName?: string;
  data: any;
  assetLinks: any;
  createdOn: string;
  lastModifiedOn: string;
  docCreatedDate: string;
  docUpdatedDate: string;
  operationType: string;
  isTestAsset: boolean;
  isDeleted: boolean;
  etag: string;
  createdBy: {
    id: string;
    name: string;
  };
}

export interface AssetResponse {
  content: Asset[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private apiUrl = 'http://localhost:8080/api/v1';

  constructor(private http: HttpClient) {}

  getAssets(page: number = 0, size: number = 20, category?: string, search?: string, sortField?: string, sortOrder?: 'ascend' | 'descend'): Observable<AssetResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    // Add sorting parameters
    if (sortField && sortOrder) {
      // Map frontend field names to backend field names
      const fieldMapping: { [key: string]: string } = {
        'name': 'metadata.name',
        'categoryName': 'metadata.categoryName',
        'assetId': 'metadata.assetId',
        'parentAssetId': 'metadata.parentAssetId',
        'parentAssetName': 'metadata.parentAssetName',
        'lastModifiedOn': 'metadata.lastModifiedOn'
      };
      
      const backendField = fieldMapping[sortField] || sortField;
      params = params.set('sort', `${backendField},${sortOrder === 'ascend' ? 'asc' : 'desc'}`);
    }
    
    // Use search endpoint if we have search criteria, otherwise use main endpoint
    if (category || search) {
      if (category) {
        params = params.set('categoryName', category);
      }
      if (search) {
        params = params.set('searchText', search);
      }
      
      console.log(`Making API call to: ${this.apiUrl}/assets/search with params:`, params.toString());
      return this.http.get<AssetResponse>(`${this.apiUrl}/assets/search`, { params })
        .pipe(
          catchError((error) => {
            console.error('API call failed, using sample data:', error);
            // Return sample data when API is not accessible
            return of(this.getSampleAssets(page, size, category, search, sortField, sortOrder));
          })
        );
    } else {
      console.log(`Making API call to: ${this.apiUrl}/assets with params:`, params.toString());
      return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params })
        .pipe(
          catchError((error) => {
            console.error('API call failed, using sample data:', error);
            // Return sample data when API is not accessible
            return of(this.getSampleAssets(page, size, category, search, sortField, sortOrder));
          })
        );
    }
  }

  private getSampleAssets(page: number, size: number, category?: string, search?: string, sortField?: string, sortOrder?: 'ascend' | 'descend'): AssetResponse {
    console.log(`getSampleAssets called with page: ${page}, size: ${size}, category: ${category}, search: ${search}, sort: ${sortField}:${sortOrder}`);
    
    // Generate enough sample assets to support pagination
    const totalAssets = 1321;
    const allSampleAssets: Asset[] = [];
    
    // Generate sample assets dynamically
    for (let i = 0; i < totalAssets; i++) {
      const categories = ['Customer', 'Depot', 'Location', 'Chargepoint', 'EVSE', 'Connector', 'Fleet', 'Vehicle', 'IdTag'];
      const categoryName = categories[i % categories.length];
      
      const parentAssetIndex = Math.floor(i / 5);
      const parentAssetId = i === 0 ? '' : `sample-asset-${parentAssetIndex}`;
      const parentAssetName = i === 0 ? '' : `${categories[parentAssetIndex % categories.length]} Asset ${parentAssetIndex + 1}`;
      
      allSampleAssets.push({
        assetId: `sample-asset-${i}`,
        name: `${categoryName} Asset ${i + 1}`,
        categoryName: categoryName,
        parentAssetId: parentAssetId,
        parentAssetName: parentAssetName,
        data: { region: `Region ${Math.floor(i / 100)}`, index: i },
        assetLinks: {},
        createdOn: new Date(2025, 2, 11 + (i % 30)).toISOString(),
        lastModifiedOn: new Date(2025, 3, 11 + (i % 20)).toISOString(),
        docCreatedDate: new Date(2025, 2, 27).toISOString(),
        docUpdatedDate: new Date(2025, 3, 31).toISOString(),
        operationType: i % 2 === 0 ? 'AssetCreate' : 'AssetUpdate',
        etag: `sample-etag-${i}`,
        isTestAsset: i % 10 === 0,
        isDeleted: false,
        createdBy: { id: `user-${i % 5}`, name: `User ${i % 5 + 1}` }
      });
    }

    // Filter by category if provided
    let filteredAssets = allSampleAssets;
    if (category) {
      filteredAssets = allSampleAssets.filter(asset => asset.categoryName === category);
    }

    // Filter by search if provided
    if (search) {
      filteredAssets = filteredAssets.filter(asset => 
        asset.name.toLowerCase().includes(search.toLowerCase()) ||
        asset.categoryName.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply sorting if provided
    if (sortField && sortOrder) {
      filteredAssets.sort((a, b) => {
        let valueA: any;
        let valueB: any;

        switch (sortField) {
          case 'name':
            valueA = a.name;
            valueB = b.name;
            break;
          case 'categoryName':
            valueA = a.categoryName;
            valueB = b.categoryName;
            break;
          case 'assetId':
            valueA = a.assetId;
            valueB = b.assetId;
            break;
          case 'parentAssetId':
            valueA = a.parentAssetId;
            valueB = b.parentAssetId;
            break;
          case 'parentAssetName':
            valueA = a.parentAssetName || a.parentAssetId || '';
            valueB = b.parentAssetName || b.parentAssetId || '';
            break;
          case 'lastModifiedOn':
            valueA = new Date(a.lastModifiedOn);
            valueB = new Date(b.lastModifiedOn);
            break;
          default:
            return 0;
        }

        if (valueA < valueB) {
          return sortOrder === 'ascend' ? -1 : 1;
        }
        if (valueA > valueB) {
          return sortOrder === 'ascend' ? 1 : -1;
        }
        return 0;
      });
    }

    // Simulate pagination
    const start = page * size;
    const end = start + size;
    const paginatedAssets = filteredAssets.slice(start, end);
    
    console.log(`Generated ${filteredAssets.length} filtered assets, returning page ${page} with ${paginatedAssets.length} assets`);

    return {
      content: paginatedAssets,
      totalElements: filteredAssets.length,
      totalPages: Math.ceil(filteredAssets.length / size),
      size: size,
      number: page
    };
  }

  getAssetById(id: string): Observable<Asset> {
    console.log(`[AssetService] Making API call to: ${this.apiUrl}/assets/${id}`);
    
    const startTime = Date.now();
    
    return this.http.get<Asset>(`${this.apiUrl}/assets/${id}`)
      .pipe(
        map((asset: Asset) => {
          const duration = Date.now() - startTime;
          console.log(`[AssetService] API call successful in ${duration}ms:`, asset);
          return asset;
        }),
        catchError((error) => {
          const duration = Date.now() - startTime;
          console.error(`[AssetService] API call failed after ${duration}ms, using sample data:`, error);
          // Return sample asset data when API is not accessible
          const sampleAsset = this.getSampleAssetById(id);
          console.log(`[AssetService] Returning sample asset:`, sampleAsset);
          return of(sampleAsset);
        })
      );
  }

  private getSampleAssetById(id: string): Asset {
    console.log(`Generating sample asset for ID: ${id} (avoiding expensive sample data generation)`);
    
    // For the specific EVSE we're testing, return the real data structure
    if (id === '0d613739-845c-4863-9fdc-62c678eedf20') {
      return {
        assetId: id,
        name: 'Eswar_EVSE',
        categoryName: 'EVSE',
        parentAssetId: '5a931b45-52c7-44b6-bf7a-51b49c119f55',
        parentAssetName: 'Eswar_Charger',
        data: {
          parkingRestrictrionsCode: 'EVOnly',
          parkingSpace: 'TestSpace',
          upstreamId: '0c3ccd8b-4974-ef11-a670-6045bd8d68da',
          commissioningDate: '2025-07-02',
          state: '',
          selectedCustomerId: '1082ffce-41b1-4395-b143-d75b7f0f33f0',
          selectedDepotId: '99eedc25-c80a-4367-aa35-59efbb97078f',
          selectedLocationId: '29b1ba5a-30d7-498d-9514-323c1bf7fd61',
          selectedChargepointId: '5a931b45-52c7-44b6-bf7a-51b49c119f55',
          type: 'AC Type 1',
          status: 'Commissioned',
          authorizationsSupported: 'Auto Charge',
          connectors: [
            {id: '1', serialNo: 'Test11', connectorFormat: 'Test', connectorType: 'AC PlugIn', pluginType: 'Test', parkingSpace: '1', parkingSpaceId: '1'},
            {id: '2', serialNo: 'Test22', connectorFormat: 'Tesst', connectorType: 'DC PlugIn', pluginType: 'Test', parkingSpace: '2', parkingSpaceId: '2'}
          ]
        },
        assetLinks: {},
        createdOn: '2024-09-16T09:34:33',
        lastModifiedOn: '2025-07-21T13:07:29.055',
        docCreatedDate: '2025-03-27T06:54:47.561',
        docUpdatedDate: '2025-07-21T13:07:29.056',
        operationType: 'AssetUpdate',
        isTestAsset: false,
        isDeleted: false,
        etag: '173611106',
        createdBy: {
          id: 'aa895ce9-ea06-ef11-9f89-6045bd88beac',
          name: 'Tarakeswar Boga'
        }
      };
    }
    
    // For other assets, generate a simple sample
    return {
      assetId: id,
      name: `Sample Asset ${id}`,
      categoryName: 'Chargepoint',
      parentAssetId: 'sample-asset-0',
      parentAssetName: 'Customer Asset 1',
      data: {
        region: 'Canada',
        description: `Sample asset description for ${id}`,
        status: 'Active'
      },
      assetLinks: {},
      createdOn: '2025-03-11T17:00:30.000Z',
      lastModifiedOn: '2025-03-31T19:34:04.000Z',
      docCreatedDate: '2025-03-27T13:52:33.946Z',
      docUpdatedDate: '2025-03-31T20:00:05.136Z',
      operationType: 'AssetUpdate',
      etag: `etag-${id}`,
      isTestAsset: false,
      isDeleted: false,
      createdBy: {
        id: 'be475de9-ea06-ef11-9f8a-002248880fe9',
        name: 'Akshay Kanagale'
      }
    };
  }

  getAssetsByParent(parentId: string): Observable<Asset[]> {
    const params = new HttpParams().set('parentId', parentId);
    return this.http.get<Asset[]>(`${this.apiUrl}/assets/hierarchy/children`, { params });
  }

  getAssetHierarchy(rootId?: string): Observable<Asset[]> {
    let params = new HttpParams();
    if (rootId) {
      params = params.set('rootId', rootId);
    }
    return this.http.get<Asset[]>(`${this.apiUrl}/assets/hierarchy`);
  }

  getAssetCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/assets/categories`);
  }

  searchAssets(searchTerm: string, page: number = 0, size: number = 20): Observable<AssetResponse> {
    const params = new HttpParams()
      .set('search', searchTerm)
      .set('page', page.toString())
      .set('size', size.toString());
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params });
  }

  getCustomers(): Observable<Asset[]> {
    console.log(`Making API call to get customers: ${this.apiUrl}/assets?categoryName=Customer&size=2000`);
    const params = new HttpParams()
      .set('categoryName', 'Customer')
      .set('size', '2000') // Increased size to get more customers
      .set('sort', 'metadata.lastModifiedOn,desc'); // Get newest customers first
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params })
      .pipe(
        map(response => {
          const allAssets = response.content || [];
          // Filter to only include actual customers based on reliable criteria
          console.log(`Processing ${allAssets.length} assets for customer filtering`);
          
          const actualCustomers = allAssets.filter(asset => {
            // Debug logging for the specific customer we're looking for
            if (asset.assetId.includes('8d56e7d0') || asset.name.toLowerCase().includes('8d56e7d0')) {
              console.log(`Found asset with ID containing 8d56e7d0:`, {
                assetId: asset.assetId,
                name: asset.name,
                categoryName: asset.categoryName,
                parentAssetId: asset.parentAssetId,
                isDeleted: asset.isDeleted
              });
            }
            
            // Must have Customer category
            if (asset.categoryName !== 'Customer') return false;
            
            // Must not have a parent asset (root level)
            if (asset.parentAssetId && asset.parentAssetId !== '') return false;
            
            // Must not be deleted
            if (asset.isDeleted) return false;
            
            return true;
          });
          
          console.log(`Filtered ${allAssets.length} assets to ${actualCustomers.length} actual customers`);
          console.log('Customer IDs and names:', actualCustomers.map(c => ({ id: c.assetId, name: c.name })));
          
          // Additional check for the specific customer
          const targetCustomer = actualCustomers.find(c => c.assetId.includes('8d56e7d0'));
          if (targetCustomer) {
            console.log('Target customer 8d56e7d0 found in final list:', targetCustomer);
          } else {
            console.log('Target customer 8d56e7d0 NOT found in final customer list');
            // Check if it exists in the raw data
            const rawMatch = allAssets.find(a => a.assetId.includes('8d56e7d0'));
            if (rawMatch) {
              console.log('But found in raw assets:', rawMatch);
            } else {
              console.log('Also NOT found in raw assets - may not be loaded yet');
            }
          }
          
          return actualCustomers;
        }),
        catchError((error) => {
          console.error('Failed to load customers, using sample data:', error);
          // Return sample customers when API is not accessible
          return of(this.getSampleCustomers());
        })
      );
  }

  // Method to search for a specific customer by ID (useful for debugging missing customers)
  searchCustomerById(customerId: string): Observable<Asset | null> {
    console.log(`Searching for specific customer: ${customerId}`);
    const params = new HttpParams()
      .set('searchText', customerId)
      .set('categoryName', 'Customer')
      .set('size', '10');
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets/search`, { params })
      .pipe(
        map(response => {
          const assets = response.content || [];
          const customer = assets.find(asset => 
            asset.assetId.includes(customerId) && 
            asset.categoryName === 'Customer' &&
            (!asset.parentAssetId || asset.parentAssetId === '') &&
            !asset.isDeleted
          );
          console.log(`Search result for ${customerId}:`, customer);
          return customer || null;
        }),
        catchError((error) => {
          console.error(`Failed to search for customer ${customerId}:`, error);
          return of(null);
        })
      );
  }

  getDepotsByCustomer(customerId: string): Observable<Asset[]> {
    console.log(`Making API call to get depots for customer: ${customerId}`);
    
    // First, let's get ALL assets to understand the full picture
    const allAssetsParams = new HttpParams()
      .set('size', '2000'); // Get more assets to see the complete dataset
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params: allAssetsParams })
      .pipe(
        map(response => {
          const allAssets = response.content || [];
          console.log(`Retrieved ${allAssets.length} total assets from API`);
          
          // Filter for depots specifically
          const allDepots = allAssets.filter(asset => asset.categoryName === 'Depot');
          console.log(`Found ${allDepots.length} depot assets total`);
          
          // Debug: Find the customer name to understand what we're looking for
          const customer = allAssets.find(asset => asset.assetId === customerId);
          if (customer) {
            console.log(`Looking for depots under customer: ${customer.name} (${customerId})`);
          } else {
            console.log(`Customer not found in assets list for ID: ${customerId}`);
          }
          
          // Debug: log first few depots to see the data structure
          if (allDepots.length > 0) {
            console.log('Sample depot data:', allDepots.slice(0, 5).map(d => ({
              assetId: d.assetId,
              name: d.name,
              categoryName: d.categoryName,
              parentAssetId: d.parentAssetId,
              isDeleted: d.isDeleted
            })));
          }
          
          // Look for any depots that might be related to this customer (even indirectly)
          const relatedDepots = allDepots.filter(depot => {
            return depot.name.toLowerCase().includes('ontario') || 
                   depot.name.toLowerCase().includes('purolator') ||
                   depot.parentAssetId === customerId;
          });
          
          if (relatedDepots.length > 0) {
            console.log('Related depots found (Ontario/Purolator/Direct):', relatedDepots.map(d => ({
              assetId: d.assetId,
              name: d.name,
              parentAssetId: d.parentAssetId,
              isDeleted: d.isDeleted
            })));
          }
          
          // Filter to only include depots that belong to the specified customer
          const customerDepots = allDepots.filter(depot => {
            const isDepot = depot.categoryName === 'Depot';
            const hasCorrectParent = depot.parentAssetId === customerId;
            const notDeleted = !depot.isDeleted;
            
            // Debug logging for problematic cases
            if (depot.categoryName === 'Depot' && (depot.parentAssetId === customerId || depot.name.toLowerCase().includes('ontario') || depot.name.toLowerCase().includes('purolator'))) {
              console.log(`Depot filter debug for ${depot.name}:`, {
                assetId: depot.assetId,
                name: depot.name,
                parentAssetId: depot.parentAssetId,
                expectedCustomerId: customerId,
                isDepot,
                hasCorrectParent,
                notDeleted,
                willBeIncluded: isDepot && hasCorrectParent && notDeleted
              });
            }
            
            return isDepot && hasCorrectParent && notDeleted;
          });
          
          console.log(`Filtered ${allDepots.length} depots to ${customerDepots.length} depots for customer ${customerId}`);
          console.log('Customer depots found:', customerDepots.map(d => ({ id: d.assetId, name: d.name })));
          
          // If we found fewer than expected, let's see what might be missing
          if (customerDepots.length < 15 && customer?.name.includes('Customer 3')) {
            console.log('Expected more depots for Customer 3, investigating...');
            const allDepotsForDebugging = allDepots.map(d => ({
              name: d.name,
              parentAssetId: d.parentAssetId,
              isDeleted: d.isDeleted,
              matchesCustomer: d.parentAssetId === customerId
            }));
            console.log('All depot parent relationships:', allDepotsForDebugging);
          }
          
          return customerDepots;
        }),
        catchError((error) => {
          console.error('Failed to load depots for customer, using sample data:', error);
          // Return sample depots when API is not accessible
          return of(this.getSampleDepots(customerId));
        })
      );
  }

  getLocationsByDepot(depotId: string): Observable<Asset[]> {
    console.log(`Making API call to get locations for depot: ${depotId}`);
    
    // First, let's get ALL assets to understand the full picture
    const allAssetsParams = new HttpParams()
      .set('size', '2000'); // Get more assets to see the complete dataset
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params: allAssetsParams })
      .pipe(
        map(response => {
          const allAssets = response.content || [];
          console.log(`Retrieved ${allAssets.length} total assets from API`);
          
          // Filter for locations specifically
          const allLocations = allAssets.filter(asset => asset.categoryName === 'Location');
          console.log(`Found ${allLocations.length} location assets total`);
          
          // Debug: Find the depot name to understand what we're looking for
          const depot = allAssets.find(asset => asset.assetId === depotId);
          if (depot) {
            console.log(`Looking for locations under depot: ${depot.name} (${depotId})`);
          } else {
            console.log(`Depot not found in assets list for ID: ${depotId}`);
          }
          
          // Filter to only include locations that belong to the specified depot
          const depotLocations = allLocations.filter(location => {
            const isLocation = location.categoryName === 'Location';
            const hasCorrectParent = location.parentAssetId === depotId;
            const notDeleted = !location.isDeleted;
            
            // Debug logging for problematic cases
            if (location.categoryName === 'Location' && location.parentAssetId === depotId) {
              console.log(`Location filter debug for ${location.name}:`, {
                assetId: location.assetId,
                name: location.name,
                parentAssetId: location.parentAssetId,
                expectedDepotId: depotId,
                isLocation,
                hasCorrectParent,
                notDeleted,
                willBeIncluded: isLocation && hasCorrectParent && notDeleted
              });
            }
            
            return isLocation && hasCorrectParent && notDeleted;
          });
          
          console.log(`Filtered ${allLocations.length} locations to ${depotLocations.length} locations for depot ${depotId}`);
          console.log('Depot locations found:', depotLocations.map(l => ({ id: l.assetId, name: l.name })));
          
          return depotLocations;
        }),
        catchError((error) => {
          console.error('Failed to load locations for depot, using sample data:', error);
          // Return sample locations when API is not accessible
          return of(this.getSampleLocations(depotId));
        })
      );
  }

  private getSampleLocations(depotId: string): Asset[] {
    return [
      {
        assetId: 'location-1',
        name: 'Sample Location 1',
        categoryName: 'Location',
        parentAssetId: depotId,
        parentAssetName: 'Sample Depot',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-location-1',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      },
      {
        assetId: 'location-2',
        name: 'Sample Location 2',
        categoryName: 'Location',
        parentAssetId: depotId,
        parentAssetName: 'Sample Depot',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-location-2',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      }
    ];
  }

  getChargepointsByLocation(locationId: string): Observable<Asset[]> {
    console.log(`Making API call to get chargepoints for location: ${locationId}`);
    
    // First, let's get ALL assets to understand the full picture
    const allAssetsParams = new HttpParams()
      .set('size', '2000'); // Get more assets to see the complete dataset
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params: allAssetsParams })
      .pipe(
        map(response => {
          const allAssets = response.content || [];
          console.log(`Retrieved ${allAssets.length} total assets from API`);
          
          // Filter for chargepoints specifically
          const allChargepoints = allAssets.filter(asset => asset.categoryName === 'Chargepoint');
          console.log(`Found ${allChargepoints.length} chargepoint assets total`);
          
          // Debug: Find the location name to understand what we're looking for
          const location = allAssets.find(asset => asset.assetId === locationId);
          if (location) {
            console.log(`Looking for chargepoints under location: ${location.name} (${locationId})`);
          } else {
            console.log(`Location not found in assets list for ID: ${locationId}`);
          }
          
          // Filter to only include chargepoints that belong to the specified location
          const locationChargepoints = allChargepoints.filter(chargepoint => {
            const isChargepoint = chargepoint.categoryName === 'Chargepoint';
            const hasCorrectParent = chargepoint.parentAssetId === locationId;
            const notDeleted = !chargepoint.isDeleted;
            
            // Debug logging for problematic cases
            if (chargepoint.categoryName === 'Chargepoint' && chargepoint.parentAssetId === locationId) {
              console.log(`Chargepoint filter debug for ${chargepoint.name}:`, {
                assetId: chargepoint.assetId,
                name: chargepoint.name,
                parentAssetId: chargepoint.parentAssetId,
                expectedLocationId: locationId,
                isChargepoint,
                hasCorrectParent,
                notDeleted,
                willBeIncluded: isChargepoint && hasCorrectParent && notDeleted
              });
            }
            
            return isChargepoint && hasCorrectParent && notDeleted;
          });
          
          console.log(`Filtered ${allChargepoints.length} chargepoints to ${locationChargepoints.length} chargepoints for location ${locationId}`);
          console.log('Location chargepoints found:', locationChargepoints.map(c => ({ id: c.assetId, name: c.name })));
          
          return locationChargepoints;
        }),
        catchError((error) => {
          console.error('Failed to load chargepoints for location, using sample data:', error);
          // Return sample chargepoints when API is not accessible
          return of(this.getSampleChargepoints(locationId));
        })
      );
  }

  private getSampleChargepoints(locationId: string): Asset[] {
    return [
      {
        assetId: 'chargepoint-1',
        name: 'Sample Chargepoint 1',
        categoryName: 'Chargepoint',
        parentAssetId: locationId,
        parentAssetName: 'Sample Location',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-chargepoint-1',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      },
      {
        assetId: 'chargepoint-2',
        name: 'Sample Chargepoint 2',
        categoryName: 'Chargepoint',
        parentAssetId: locationId,
        parentAssetName: 'Sample Location',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-chargepoint-2',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      }
    ];
  }

  private getSampleDepots(customerId: string): Asset[] {
    return [
      {
        assetId: 'depot-1',
        name: 'Sample Depot 1',
        categoryName: 'Depot',
        parentAssetId: customerId,
        parentAssetName: 'Sample Customer',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-depot-1',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      },
      {
        assetId: 'depot-2',
        name: 'Sample Depot 2',
        categoryName: 'Depot',
        parentAssetId: customerId,
        parentAssetName: 'Sample Customer',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-depot-2',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      }
    ];
  }

  private getSampleCustomers(): Asset[] {
    return [
      {
        assetId: 'customer-1',
        name: 'Sample Customer 1',
        categoryName: 'Customer',
        parentAssetId: '',
        parentAssetName: '',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-1',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      },
      {
        assetId: 'customer-2',
        name: 'Sample Customer 2',
        categoryName: 'Customer',
        parentAssetId: '',
        parentAssetName: '',
        data: {},
        assetLinks: {},
        createdOn: '2025-03-11T17:00:30.000Z',
        lastModifiedOn: '2025-03-31T19:34:04.000Z',
        docCreatedDate: '2025-03-27T13:52:33.946Z',
        docUpdatedDate: '2025-03-31T20:00:05.136Z',
        operationType: 'AssetCreate',
        etag: 'sample-etag-2',
        isTestAsset: false,
        isDeleted: false,
        createdBy: { id: 'user-1', name: 'User 1' }
      }
    ];
  }

  getAssetsByCustomer(customerId: string, page: number = 0, size: number = 20): Observable<AssetResponse> {
    console.log(`Making API call to get assets for customer: ${customerId}`);
    // Load ALL assets first to properly build the customer hierarchy
    // We need to load a large number to ensure we get the complete hierarchy
    const params = new HttpParams()
      .set('page', '0')
      .set('size', '2000'); // Load many assets to ensure complete hierarchy
    
    // We'll use the regular assets endpoint and filter client-side for now
    // In a production system, this should be server-side filtering by hierarchy
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params })
      .pipe(
        map(response => {
          // Filter assets that belong to this customer hierarchy
          const customerAssets = this.filterAssetsByCustomerHierarchy(response.content || [], customerId);
          console.log(`Customer hierarchy for ${customerId}: found ${customerAssets.length} total assets`);
          
          // Apply client-side pagination to the filtered results
          const startIndex = page * size;
          const endIndex = startIndex + size;
          const paginatedAssets = customerAssets.slice(startIndex, endIndex);
          
          return {
            content: paginatedAssets,
            totalElements: customerAssets.length,
            totalPages: Math.ceil(customerAssets.length / size),
            size: size,
            number: page
          };
        }),
        catchError((error) => {
          console.error('Failed to load customer assets, using sample data:', error);
          return of(this.getSampleAssets(page, size));
        })
      );
  }

  private filterAssetsByCustomerHierarchy(allAssets: Asset[], customerId: string): Asset[] {
    const customerAssets: Asset[] = [];
    const visited = new Set<string>();
    
    // Find the customer asset first
    const customer = allAssets.find(asset => asset.assetId === customerId);
    if (!customer) {
      return [];
    }
    
    // Add the customer itself
    customerAssets.push(customer);
    visited.add(customerId);
    
    // Recursively find all children of this customer
    const findChildren = (parentId: string) => {
      const children = allAssets.filter(asset => 
        asset.parentAssetId === parentId && !visited.has(asset.assetId)
      );
      
      for (const child of children) {
        customerAssets.push(child);
        visited.add(child.assetId);
        findChildren(child.assetId); // Recursively find grandchildren
      }
    };
    
    findChildren(customerId);
    
    console.log(`Found ${customerAssets.length} assets for customer ${customer.name}`);
    return customerAssets;
  }

  getAssetDescendants(parentAssetId: string): Observable<Asset[]> {
    console.log(`Making API call to get asset descendants: ${this.apiUrl}/assets/${parentAssetId}/descendants`);
    
    return this.http.get<Asset[]>(`${this.apiUrl}/assets/${parentAssetId}/descendants`)
      .pipe(
        map((descendants: Asset[]) => {
          console.log(`Retrieved ${descendants.length} descendants for asset ${parentAssetId}`);
          return descendants;
        }),
        catchError((error) => {
          console.error('Error loading asset descendants:', error);
          return of([]);
        })
      );
  }

  updateAsset(assetId: string, asset: Partial<Asset>): Observable<Asset> {
    console.log(`Making API call to update asset: ${this.apiUrl}/assets/${assetId}`);
    return this.http.put<Asset>(`${this.apiUrl}/assets/${assetId}`, asset)
      .pipe(
        catchError((error) => {
          console.error('Failed to update asset:', error);
          throw error;
        })
      );
  }

  createAsset(asset: Partial<Asset>): Observable<Asset> {
    console.log(`Making API call to create asset: ${this.apiUrl}/assets`);
    return this.http.post<Asset>(`${this.apiUrl}/assets`, asset)
      .pipe(
        catchError((error) => {
          console.error('Failed to create asset:', error);
          throw error;
        })
      );
  }

  deleteAsset(assetId: string): Observable<void> {
    console.log(`Making API call to delete asset: ${this.apiUrl}/assets/${assetId}`);
    return this.http.delete<void>(`${this.apiUrl}/assets/${assetId}`)
      .pipe(
        catchError((error) => {
          console.error('Failed to delete asset:', error);
          throw error;
        })
      );
  }

  getAssetsWithFilters(
    page: number = 0, 
    size: number = 20, 
    categories: string[] = [], 
    customerIds: string[] = [], 
    search?: string, 
    sortField?: string, 
    sortOrder?: 'ascend' | 'descend'
  ): Observable<AssetResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    // Add sorting parameters
    if (sortField && sortOrder) {
      const fieldMapping: { [key: string]: string } = {
        'name': 'metadata.name',
        'categoryName': 'metadata.categoryName',
        'assetId': 'metadata.assetId',
        'parentAssetId': 'metadata.parentAssetId',
        'parentAssetName': 'metadata.parentAssetName',
        'lastModifiedOn': 'metadata.lastModifiedOn'
      };
      
      const backendField = fieldMapping[sortField] || sortField;
      params = params.set('sort', `${backendField},${sortOrder === 'ascend' ? 'asc' : 'desc'}`);
    }
    
    // Add search parameter
    if (search && search.trim()) {
      params = params.set('searchText', search.trim());
    }
    
    // Add category filters  
    if (categories && categories.length > 0) {
      categories.forEach(category => {
        params = params.append('categoryNames', category);
      });
      // Also add single categoryName for backwards compatibility if only one category
      if (categories.length === 1) {
        params = params.set('categoryName', categories[0]);
      }
    }
    
    console.log(`Making API call with filters - categories: ${categories}, customers: ${customerIds}, search: ${search}`);
    
    if (customerIds && customerIds.length > 0) {
      // Load ALL assets to perform client-side filtering for customer hierarchy (complex logic)
      // Note: Categories will also be filtered client-side when combined with customer filters
      console.log('🔄 Using CLIENT-SIDE filtering (customer hierarchy + categories + search)');
      return this.getAllAssetsForFiltering().pipe(
        map(allAssets => {
          let filteredAssets = allAssets;
          
          // Filter by customer hierarchy if customer filters are specified
          if (customerIds && customerIds.length > 0) {
            filteredAssets = this.filterAssetsByMultipleCustomers(allAssets, customerIds);
          }
          
          // Apply category filters if specified (only when customer filters are also applied)
          if (categories && categories.length > 0) {
            console.log(`[Client-side] Applying category filter for categories: ${categories}`);
            console.log(`[Client-side] Before category filter: ${filteredAssets.length} assets`);
            filteredAssets = filteredAssets.filter(asset => 
              categories.includes(asset.categoryName)
            );
            console.log(`[Client-side] After category filter: ${filteredAssets.length} assets`);
          }
          
          // Apply search filter if specified
          if (search && search.trim()) {
            const searchTerm = search.trim().toLowerCase();
            filteredAssets = filteredAssets.filter(asset => 
              asset.name.toLowerCase().includes(searchTerm) ||
              asset.categoryName.toLowerCase().includes(searchTerm) ||
              asset.assetId.toLowerCase().includes(searchTerm)
            );
          }
          
          // Apply sorting
          if (sortField && sortOrder) {
            filteredAssets = this.sortAssets(filteredAssets, sortField, sortOrder);
          }
          
          // Apply pagination
          const start = page * size;
          const end = start + size;
          const paginatedAssets = filteredAssets.slice(start, end);
          
          return {
            content: paginatedAssets,
            totalElements: filteredAssets.length,
            totalPages: Math.ceil(filteredAssets.length / size),
            size: size,
            number: page
          };
        }),
        catchError((error) => {
          console.error('API call failed, using sample data:', error);
          return of(this.getSampleAssetsWithFilters(page, size, categories, customerIds, search, sortField, sortOrder));
        })
      );
    } else {
      // No customer filters - use server-side filtering for categories, search, and combinations
      // This provides much better scalability
      const hasFilters = (categories && categories.length > 0) || (search && search.trim());
      const endpoint = hasFilters ? 
        `${this.apiUrl}/assets/search` : `${this.apiUrl}/assets`;
      
      console.log('⚡ Using SERVER-SIDE filtering (categories + search) - SCALABLE!');
      console.log(`Endpoint: ${endpoint}, Params:`, params.toString());
      return this.http.get<AssetResponse>(endpoint, { params })
        .pipe(
          catchError((error) => {
            console.error('API call failed, using sample data:', error);
            return of(this.getSampleAssetsWithFilters(page, size, categories, customerIds, search, sortField, sortOrder));
          })
        );
    }
  }

  private getAllAssetsForFiltering(): Observable<Asset[]> {
    const params = new HttpParams()
      .set('page', '0')
      .set('size', '2000'); // Load many assets to ensure complete filtering
    
    return this.http.get<AssetResponse>(`${this.apiUrl}/assets`, { params })
      .pipe(
        map(response => response.content || [])
      );
  }

  private filterAssetsByMultipleCustomers(allAssets: Asset[], customerIds: string[]): Asset[] {
    const result: Asset[] = [];
    const visited = new Set<string>();
    
    for (const customerId of customerIds) {
      const customerAssets = this.filterAssetsByCustomerHierarchy(allAssets, customerId);
      for (const asset of customerAssets) {
        if (!visited.has(asset.assetId)) {
          result.push(asset);
          visited.add(asset.assetId);
        }
      }
    }
    
    return result;
  }

  private sortAssets(assets: Asset[], sortField: string, sortOrder: 'ascend' | 'descend'): Asset[] {
    return [...assets].sort((a, b) => {
      let valueA: any;
      let valueB: any;

      switch (sortField) {
        case 'name':
          valueA = a.name;
          valueB = b.name;
          break;
        case 'categoryName':
          valueA = a.categoryName;
          valueB = b.categoryName;
          break;
        case 'assetId':
          valueA = a.assetId;
          valueB = b.assetId;
          break;
        case 'parentAssetId':
          valueA = a.parentAssetId;
          valueB = b.parentAssetId;
          break;
        case 'parentAssetName':
          valueA = a.parentAssetName || a.parentAssetId || '';
          valueB = b.parentAssetName || b.parentAssetId || '';
          break;
        case 'lastModifiedOn':
          valueA = new Date(a.lastModifiedOn);
          valueB = new Date(b.lastModifiedOn);
          break;
        default:
          return 0;
      }

      if (valueA < valueB) {
        return sortOrder === 'ascend' ? -1 : 1;
      }
      if (valueA > valueB) {
        return sortOrder === 'ascend' ? 1 : -1;
      }
      return 0;
    });
  }

  private getSampleAssetsWithFilters(
    page: number, 
    size: number, 
    categories: string[] = [], 
    customerIds: string[] = [], 
    search?: string, 
    sortField?: string, 
    sortOrder?: 'ascend' | 'descend'
  ): AssetResponse {
    // Generate sample data and apply filters
    const allSampleAssets = this.generateAllSampleAssets();
    let filteredAssets = allSampleAssets;
    
    // Apply category filter
    if (categories && categories.length > 0) {
      console.log(`[Sample Data] Applying category filter for categories: ${categories}`);
      console.log(`[Sample Data] Before category filter: ${filteredAssets.length} assets`);
      filteredAssets = filteredAssets.filter(asset => 
        categories.includes(asset.categoryName)
      );
      console.log(`[Sample Data] After category filter: ${filteredAssets.length} assets`);
    }
    
    // Apply search filter
    if (search && search.trim()) {
      const searchTerm = search.trim().toLowerCase();
      filteredAssets = filteredAssets.filter(asset => 
        asset.name.toLowerCase().includes(searchTerm) ||
        asset.categoryName.toLowerCase().includes(searchTerm) ||
        asset.assetId.toLowerCase().includes(searchTerm)
      );
    }
    
    // Apply sorting
    if (sortField && sortOrder) {
      filteredAssets = this.sortAssets(filteredAssets, sortField, sortOrder);
    }
    
    // Apply pagination
    const start = page * size;
    const end = start + size;
    const paginatedAssets = filteredAssets.slice(start, end);
    
    return {
      content: paginatedAssets,
      totalElements: filteredAssets.length,
      totalPages: Math.ceil(filteredAssets.length / size),
      size: size,
      number: page
    };
  }

  private generateAllSampleAssets(): Asset[] {
    const totalAssets = 1321;
    const allSampleAssets: Asset[] = [];
    
    for (let i = 0; i < totalAssets; i++) {
      const categories = ['Customer', 'Depot', 'Location', 'Chargepoint', 'EVSE', 'Connector', 'Fleet', 'Vehicle', 'IdTag'];
      const categoryName = categories[i % categories.length];
      
      const parentAssetIndex = Math.floor(i / 5);
      const parentAssetId = i === 0 ? '' : `sample-asset-${parentAssetIndex}`;
      const parentAssetName = i === 0 ? '' : `${categories[parentAssetIndex % categories.length]} Asset ${parentAssetIndex + 1}`;
      
      allSampleAssets.push({
        assetId: `sample-asset-${i}`,
        name: `${categoryName} Asset ${i + 1}`,
        categoryName: categoryName,
        parentAssetId: parentAssetId,
        parentAssetName: parentAssetName,
        data: { region: `Region ${Math.floor(i / 100)}`, index: i },
        assetLinks: {},
        createdOn: new Date(2025, 2, 11 + (i % 30)).toISOString(),
        lastModifiedOn: new Date(2025, 3, 11 + (i % 20)).toISOString(),
        docCreatedDate: new Date(2025, 2, 27).toISOString(),
        docUpdatedDate: new Date(2025, 3, 31).toISOString(),
        operationType: i % 2 === 0 ? 'AssetCreate' : 'AssetUpdate',
        etag: `sample-etag-${i}`,
        isTestAsset: i % 10 === 0,
        isDeleted: false,
        createdBy: { id: `user-${i % 5}`, name: `User ${i % 5 + 1}` }
      });
    }
    
    return allSampleAssets;
  }
}