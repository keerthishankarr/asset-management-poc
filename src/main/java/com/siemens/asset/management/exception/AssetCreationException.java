package com.siemens.asset.management.exception;

/**
 * Exception thrown when asset creation fails
 */
public class AssetCreationException extends AssetManagementException {
    
    public AssetCreationException(String message) {
        super("ASSET_CREATION_FAILED", message);
    }
    
    public AssetCreationException(String message, Throwable cause) {
        super("ASSET_CREATION_FAILED", message, cause);
    }
}