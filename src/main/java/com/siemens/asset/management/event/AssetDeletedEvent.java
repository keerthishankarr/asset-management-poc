package com.siemens.asset.management.event;

import com.siemens.asset.management.model.entity.Asset;
import org.springframework.context.ApplicationEvent;

/**
 * Event published when an asset is deleted
 */
public class AssetDeletedEvent extends ApplicationEvent {
    
    private final Asset asset;
    
    public AssetDeletedEvent(Object source, Asset asset) {
        super(source);
        this.asset = asset;
    }
    
    public Asset getAsset() {
        return asset;
    }
}