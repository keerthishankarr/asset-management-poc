package com.siemens.asset.management.exception;

/**
 * Exception thrown when an asset is not found
 */
public class AssetNotFoundException extends AssetManagementException {
    
    public AssetNotFoundException(String message) {
        super("ASSET_NOT_FOUND", message);
    }
    
    public AssetNotFoundException(String message, Throwable cause) {
        super("ASSET_NOT_FOUND", message, cause);
    }
}