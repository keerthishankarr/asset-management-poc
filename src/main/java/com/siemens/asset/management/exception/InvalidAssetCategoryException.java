package com.siemens.asset.management.exception;

/**
 * Exception thrown when an invalid asset category is provided
 */
public class InvalidAssetCategoryException extends AssetManagementException {
    
    public InvalidAssetCategoryException(String message) {
        super("INVALID_ASSET_CATEGORY", message);
    }
    
    public InvalidAssetCategoryException(String message, Throwable cause) {
        super("INVALID_ASSET_CATEGORY", message, cause);
    }
}