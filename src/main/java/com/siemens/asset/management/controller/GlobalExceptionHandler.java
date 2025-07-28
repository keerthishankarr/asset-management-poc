package com.siemens.asset.management.controller;

import com.siemens.asset.management.exception.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Global exception handler for all controllers
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * Handle asset not found exceptions
     */
    @ExceptionHandler(AssetNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleAssetNotFoundException(
            AssetNotFoundException ex, WebRequest request) {
        
        logger.warn("Asset not found: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    /**
     * Handle validation exceptions
     */
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            ValidationException ex, WebRequest request) {
        
        logger.warn("Validation error: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    /**
     * Handle hierarchy violation exceptions
     */
    @ExceptionHandler(HierarchyViolationException.class)
    public ResponseEntity<ErrorResponse> handleHierarchyViolationException(
            HierarchyViolationException ex, WebRequest request) {
        
        logger.warn("Hierarchy violation: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    /**
     * Handle invalid asset category exceptions
     */
    @ExceptionHandler(InvalidAssetCategoryException.class)
    public ResponseEntity<ErrorResponse> handleInvalidAssetCategoryException(
            InvalidAssetCategoryException ex, WebRequest request) {
        
        logger.warn("Invalid asset category: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    /**
     * Handle asset creation exceptions
     */
    @ExceptionHandler(AssetCreationException.class)
    public ResponseEntity<ErrorResponse> handleAssetCreationException(
            AssetCreationException ex, WebRequest request) {
        
        logger.error("Asset creation failed: {}", ex.getMessage(), ex);
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Handle asset update exceptions
     */
    @ExceptionHandler(AssetUpdateException.class)
    public ResponseEntity<ErrorResponse> handleAssetUpdateException(
            AssetUpdateException ex, WebRequest request) {
        
        logger.error("Asset update failed: {}", ex.getMessage(), ex);
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Handle asset deletion exceptions
     */
    @ExceptionHandler(AssetDeletionException.class)
    public ResponseEntity<ErrorResponse> handleAssetDeletionException(
            AssetDeletionException ex, WebRequest request) {
        
        logger.warn("Asset deletion failed: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    /**
     * Handle validation errors from @Valid annotations
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ValidationErrorResponse> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, WebRequest request) {
        
        logger.warn("Request validation failed: {}", ex.getMessage());
        
        Map<String, String> fieldErrors = new HashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.put(error.getField(), error.getDefaultMessage());
        }
        
        ValidationErrorResponse error = ValidationErrorResponse.validationBuilder()
                .code("VALIDATION_ERROR")
                .message("Invalid request data")
                .fieldErrors(fieldErrors)
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    /**
     * Handle general asset management exceptions
     */
    @ExceptionHandler(AssetManagementException.class)
    public ResponseEntity<ErrorResponse> handleAssetManagementException(
            AssetManagementException ex, WebRequest request) {
        
        logger.error("Asset management error: {}", ex.getMessage(), ex);
        
        ErrorResponse error = ErrorResponse.builder()
                .code(ex.getErrorCode())
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Handle all other exceptions
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
            Exception ex, WebRequest request) {
        
        logger.error("Unexpected error occurred: {}", ex.getMessage(), ex);
        
        ErrorResponse error = ErrorResponse.builder()
                .code("INTERNAL_ERROR")
                .message("An unexpected error occurred")
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false))
                .build();
                
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    /**
     * Standard error response
     */
    public static class ErrorResponse {
        private String code;
        private String message;
        private LocalDateTime timestamp;
        private String path;

        // Builder pattern
        public static Builder builder() {
            return new Builder();
        }

        public static class Builder {
            private ErrorResponse response = new ErrorResponse();

            public Builder code(String code) {
                response.code = code;
                return this;
            }

            public Builder message(String message) {
                response.message = message;
                return this;
            }

            public Builder timestamp(LocalDateTime timestamp) {
                response.timestamp = timestamp;
                return this;
            }

            public Builder path(String path) {
                response.path = path;
                return this;
            }

            public ErrorResponse build() {
                return response;
            }
        }

        // Getters and setters
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }

        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

        public String getPath() { return path; }
        public void setPath(String path) { this.path = path; }
    }

    /**
     * Validation error response with field-specific errors
     */
    public static class ValidationErrorResponse extends ErrorResponse {
        private Map<String, String> fieldErrors;

        public static ValidationErrorBuilder validationBuilder() {
            return new ValidationErrorBuilder();
        }

        public static class ValidationErrorBuilder {
            private ValidationErrorResponse response = new ValidationErrorResponse();

            public ValidationErrorBuilder code(String code) {
                response.setCode(code);
                return this;
            }

            public ValidationErrorBuilder message(String message) {
                response.setMessage(message);
                return this;
            }

            public ValidationErrorBuilder fieldErrors(Map<String, String> fieldErrors) {
                response.fieldErrors = fieldErrors;
                return this;
            }

            public ValidationErrorBuilder timestamp(LocalDateTime timestamp) {
                response.setTimestamp(timestamp);
                return this;
            }

            public ValidationErrorBuilder path(String path) {
                response.setPath(path);
                return this;
            }

            public ValidationErrorResponse build() {
                return response;
            }
        }

        public Map<String, String> getFieldErrors() { return fieldErrors; }
        public void setFieldErrors(Map<String, String> fieldErrors) { this.fieldErrors = fieldErrors; }
    }
}