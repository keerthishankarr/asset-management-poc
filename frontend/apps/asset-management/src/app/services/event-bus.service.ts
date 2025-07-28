import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

import { MFEEvent, EventType } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventBusService {
  private eventSubject = new Subject<MFEEvent>();
  public events$ = this.eventSubject.asObservable();

  emit(event: MFEEvent): void {
    console.log('EventBus: Emitting event', event);
    this.eventSubject.next(event);
    
    // Also emit as custom DOM event for cross-MFE communication
    window.dispatchEvent(new CustomEvent('mfe-event', { 
      detail: event,
      bubbles: true 
    }));
  }

  subscribe(eventType: EventType): Observable<any> {
    return this.events$.pipe(
      filter(event => event.type === eventType),
      map(event => event.payload)
    );
  }

  subscribeToMultiple(eventTypes: EventType[]): Observable<MFEEvent> {
    return this.events$.pipe(
      filter(event => eventTypes.includes(event.type as EventType))
    );
  }

  // Listen to events from other MFEs via DOM events
  listenToGlobalEvents(): void {
    window.addEventListener('mfe-event', (event: any) => {
      const mfeEvent = event.detail as MFEEvent;
      if (mfeEvent.source !== 'asset-management') {
        console.log('EventBus: Received global event', mfeEvent);
        this.eventSubject.next(mfeEvent);
      }
    });
  }

  // Utility methods for common events
  emitAssetSelected(asset: any): void {
    this.emit({
      type: 'ASSET_SELECTED',
      payload: asset,
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitAssetCreated(asset: any): void {
    this.emit({
      type: 'ASSET_CREATED',
      payload: asset,
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitAssetUpdated(asset: any): void {
    this.emit({
      type: 'ASSET_UPDATED',
      payload: asset,
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitAssetDeleted(assetId: string): void {
    this.emit({
      type: 'ASSET_DELETED',
      payload: { assetId },
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitHierarchyUpdated(hierarchy: any[]): void {
    this.emit({
      type: 'HIERARCHY_UPDATED',
      payload: hierarchy,
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitLoadingState(loading: boolean, operation?: string): void {
    this.emit({
      type: 'LOADING_STATE_CHANGED',
      payload: { loading, operation },
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitError(error: any, operation?: string): void {
    this.emit({
      type: 'ERROR_OCCURRED',
      payload: { error, operation },
      source: 'asset-management',
      timestamp: Date.now()
    });
  }

  emitSuccess(message: string, operation?: string): void {
    this.emit({
      type: 'SUCCESS_MESSAGE',
      payload: { message, operation },
      source: 'asset-management',
      timestamp: Date.now()
    });
  }
}