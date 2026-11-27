package com.pathoflow.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** Validates the client input used to add a pathology test. */
public record TestRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9]{2,10}$") String code,
        @NotBlank @Size(max = 50) String sampleType,
        @NotBlank @Size(max = 200) String normalRange,
        @NotNull @DecimalMin("0.01") BigDecimal price) {
}
