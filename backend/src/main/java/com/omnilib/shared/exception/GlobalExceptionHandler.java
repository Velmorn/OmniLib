package com.omnilib.shared.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception exception, Object body, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        ApiError error = switch (exception) {
            case MethodArgumentNotValidException invalid -> new ApiError(status.value(), "Validation failed",
                    invalid.getBindingResult().getFieldErrors().stream()
                            .map(field -> new ValidationError(field.getField(), field.getDefaultMessage()))
                            .toList());
            case HttpMessageNotReadableException unreadable -> new ApiError(status.value(),
                    "Invalid or missing request body", List.of());
            case ResponseStatusException responseStatus when responseStatus.getReason() != null ->
                    new ApiError(status.value(), responseStatus.getReason(), List.of());
            default -> new ApiError(status.value(), statusMessage(status), List.of());
        };
        return super.handleExceptionInternal(exception, error, headers, status, request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpectedException(Exception exception, WebRequest request) {
        log.error("Unexpected error while handling an API request", exception);
        return handleExceptionInternal(exception, null, HttpHeaders.EMPTY, HttpStatus.INTERNAL_SERVER_ERROR, request);
    }

    private String statusMessage(HttpStatusCode status) {
        HttpStatus knownStatus = HttpStatus.resolve(status.value());
        return knownStatus == null ? "Request failed" : knownStatus.getReasonPhrase();
    }

    private record ApiError(int status, String message, List<ValidationError> fieldErrors) {
    }

    private record ValidationError(String field, String message) {
    }
}
