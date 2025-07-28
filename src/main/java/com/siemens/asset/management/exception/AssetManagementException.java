package com.siemens.asset.management.exception;

/**
 * Base exception class for all asset management related exceptions
 */
public class AssetManagementException extends RuntimeException {
    
    private final String errorCode;
    
    public AssetManagementException(String message) {
        super(message);
        this.errorCode = "ASSET_MANAGEMENT_ERROR";
    }
    
    public AssetManagementException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "ASSET_MANAGEMENT_ERROR";
    }
    
    public AssetManagementException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }
    
    public AssetManagementException(String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }
    
    public String getErrorCode() {
        return errorCode;
    }
}