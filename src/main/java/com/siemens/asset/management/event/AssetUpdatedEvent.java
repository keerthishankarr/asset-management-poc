package com.siemens.asset.management.event;

import com.siemens.asset.management.model.entity.Asset;
import org.springframework.context.ApplicationEvent;

/**
 * Event published when an asset is updated
 */
public class AssetUpdatedEvent extends ApplicationEvent {
    
    private final Asset asset;
    
    public AssetUpdatedEvent(Object source, Asset asset) {
        super(source);
        this.asset = asset;
    }
    
    public Asset getAsset() {
        return asset;
    }
}