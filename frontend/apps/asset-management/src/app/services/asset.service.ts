import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { EventBusService } from './event-bus.service';
import {
  Asset,
  AssetResponse,
  CreateAssetRequest,
  UpdateAssetRequest,
  AssetSearchCriteria,
  PagedResponse,
  AssetStatistics
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly apiUrl = `${environment.apiBaseUrl}/assets`;
  
  // State management
  private selectedAssetSubject = new BehaviorSubject<Asset | null>(null);
  public selectedAsset$ = this.selectedAssetSubject.asObservable();
  
  private hierarchySubject = new BehaviorSubject<Asset[]>([]);
  public hierarchy$ = this.hierarchySubject.asObservable();

  constructor(
    private http: HttpClient,
    private eventBus: EventBusService
  ) {}

  // CRUD Operations
  createAsset(request: CreateAssetRequest): Observable<AssetResponse> {
    this.eventBus.emitLoadingState(true, 'create-asset');
    
    return this.http.post<AssetResponse>(this.apiUrl, request).pipe(
      tap(response => {
        this.eventBus.emitAssetCreated(response);
        this.eventBus.emitSuccess('Asset created successfully', 'create-asset');
        this.refreshHierarchy();
      }),
      catchError(error => {
        this.eventBus.emitError(error, 'create-asset');
        return this.handleError(error);
      }),
      tap(() => this.eventBus.emitLoadingState(false, 'create-asset'))
    );
  }

  getAsset(assetId: string): Observable<AssetResponse> {
    return this.http.get<AssetResponse>(`${this.apiUrl}/${assetId}`).pipe(
      catchError(this.handleError)
    );
  }

  updateAsset(assetId: string, request: UpdateAssetRequest): Observable<AssetResponse> {
    this.eventBus.emitLoadingState(true, 'update-asset');
    
    return this.http.put<AssetResponse>(`${this.apiUrl}/${assetId}`, request).pipe(
      tap(response => {
        this.eventBus.emitAssetUpdated(response);
        this.eventBus.emitSuccess('Asset updated successfully', 'update-asset');
        this.refreshHierarchy();
      }),
      catchError(error => {
        this.eventBus.emitError(error, 'update-asset');
        return this.handleError(error);
      }),
      tap(() => this.eventBus.emitLoadingState(false, 'update-asset'))
    );
  }

  deleteAsset(assetId: string): Observable<void> {
    this.eventBus.emitLoadingState(true, 'delete-asset');
    
    return this.http.delete<void>(`${this.apiUrl}/${assetId}`).pipe(
      tap(() => {
        this.eventBus.emitAssetDeleted(assetId);
        this.eventBus.emitSuccess('Asset deleted successfully', 'delete-asset');
        this.refreshHierarchy();
      }),
      catchError(error => {
        this.eventBus.emitError(error, 'delete-asset');
        return this.handleError(error);
      }),
      tap(() => this.eventBus.emitLoadingState(false, 'delete-asset'))
    );
  }

  // Hierarchy Operations
  getAssetHierarchy(parentAssetId?: string, maxDepth?: number): Observable<Asset[]> {
    let params = new HttpParams();
    if (parentAssetId) {
      params = params.set('parentAssetId', parentAssetId);
    }
    if (maxDepth) {
      params = params.set('maxDepth', maxDepth.toString());
    }

    return this.http.get<Asset[]>(`${this.apiUrl}/hierarchy`, { params }).pipe(
      tap(hierarchy => {
        this.hierarchySubject.next(hierarchy);
        this.eventBus.emitHierarchyUpdated(hierarchy);
      }),
      catchError(this.handleError)
    );
  }

  getAssetChildren(assetId: string): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.apiUrl}/${assetId}/children`).pipe(
      catchError(this.handleError)
    );
  }

  getAssetPath(assetId: string): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.apiUrl}/${assetId}/path`).pipe(
      catchError(this.handleError)
    );
  }

  moveAsset(assetId: string, newParentAssetId: string): Observable<AssetResponse> {
    this.eventBus.emitLoadingState(true, 'move-asset');
    
    const params = new HttpParams().set('newParentAssetId', newParentAssetId);
    
    return this.http.post<AssetResponse>(`${this.apiUrl}/${assetId}/move`, null, { params }).pipe(
      tap(response => {
        this.eventBus.emit({
          type: 'ASSET_MOVED',
          payload: { asset: response, newParentAssetId },
          source: 'asset-management',
          timestamp: Date.now()
        });
        this.eventBus.emitSuccess('Asset moved successfully', 'move-asset');
        this.refreshHierarchy();
      }),
      catchError(error => {
        this.eventBus.emitError(error, 'move-asset');
        return this.handleError(error);
      }),
      tap(() => this.eventBus.emitLoadingState(false, 'move-asset'))
    );
  }

  // Search and Filter
  searchAssets(criteria: AssetSearchCriteria, page = 0, size = 20): Observable<PagedResponse<Asset>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (criteria.name) {
      params = params.set('name', criteria.name);
    }
    if (criteria.categoryName) {
      params = params.set('categoryName', criteria.categoryName);
    }
    if (criteria.parentAssetId) {
      params = params.set('parentAssetId', criteria.parentAssetId);
    }
    if (criteria.searchText) {
      params = params.set('searchText', criteria.searchText);
    }
    if (criteria.isDeleted !== undefined) {
      params = params.set('isDeleted', criteria.isDeleted.toString());
    }

    return this.http.get<PagedResponse<Asset>>(`${this.apiUrl}/search`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  // Metadata and Categories
  getAllCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`).pipe(
      catchError(this.handleError)
    );
  }

  getHierarchyStatistics(rootAssetId?: string): Observable<AssetStatistics> {
    let params = new HttpParams();
    if (rootAssetId) {
      params = params.set('rootAssetId', rootAssetId);
    }

    return this.http.get<AssetStatistics>(`${this.apiUrl}/statistics`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  // Health Check
  healthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`).pipe(
      catchError(this.handleError)
    );
  }

  // State Management
  selectAsset(asset: Asset | null): void {
    this.selectedAssetSubject.next(asset);
    if (asset) {
      this.eventBus.emitAssetSelected(asset);
    }
  }

  getSelectedAsset(): Asset | null {
    return this.selectedAssetSubject.value;
  }

  refreshHierarchy(): void {
    this.getAssetHierarchy().subscribe();
  }

  // Utility methods
  isRootAsset(asset: Asset): boolean {
    return !asset.parentAssetId;
  }

  hasChildren(asset: Asset): boolean {
    return asset.children && asset.children.length > 0;
  }

  getAssetDisplayName(asset: Asset): string {
    return `${asset.name} (${asset.categoryName})`;
  }

  // Error handling
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }

    console.error('AssetService Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}