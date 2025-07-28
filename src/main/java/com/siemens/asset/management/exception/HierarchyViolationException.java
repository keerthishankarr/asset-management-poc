package com.siemens.asset.management.exception;

/**
 * Exception thrown when hierarchy rules are violated
 */
public class HierarchyViolationException extends AssetManagementException {
    
    public HierarchyViolationException(String message) {
        super("HIERARCHY_VIOLATION", message);
    }
    
    public HierarchyViolationException(String message, Throwable cause) {
        super("HIERARCHY_VIOLATION", message, cause);
    }
}