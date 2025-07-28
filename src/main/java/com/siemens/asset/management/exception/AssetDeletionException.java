package com.siemens.asset.management.exception;

/**
 * Exception thrown when asset deletion fails
 */
public class AssetDeletionException extends AssetManagementException {
    
    public AssetDeletionException(String message) {
        super("ASSET_DELETION_FAILED", message);
    }
    
    public AssetDeletionException(String message, Throwable cause) {
        super("ASSET_DELETION_FAILED", message, cause);
    }
}