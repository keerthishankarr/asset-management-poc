package com.siemens.asset.management.exception;

/**
 * Exception thrown when asset update fails
 */
public class AssetUpdateException extends AssetManagementException {
    
    public AssetUpdateException(String message) {
        super("ASSET_UPDATE_FAILED", message);
    }
    
    public AssetUpdateException(String message, Throwable cause) {
        super("ASSET_UPDATE_FAILED", message, cause);
    }
}