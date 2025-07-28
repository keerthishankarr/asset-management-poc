package com.siemens.asset.management.event;

import com.siemens.asset.management.model.entity.Asset;
import org.springframework.context.ApplicationEvent;

/**
 * Event published when an asset is moved to a new parent
 */
public class AssetMovedEvent extends ApplicationEvent {
    
    private final Asset asset;
    private final String newParentAssetId;
    
    public AssetMovedEvent(Object source, Asset asset, String newParentAssetId) {
        super(source);
        this.asset = asset;
        this.newParentAssetId = newParentAssetId;
    }
    
    public Asset getAsset() {
        return asset;
    }
    
    public String getNewParentAssetId() {
        return newParentAssetId;
    }
}