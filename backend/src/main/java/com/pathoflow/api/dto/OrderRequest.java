package com.pathoflow.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Validates patient, test, and optional date details for a new order. */
public record OrderRequest(
        @NotBlank @Size(min = 2, max = 100) String patientName,
        @NotBlank
                @Pattern(
                        regexp = "^[6-9]\\d{9}$",
                        message = "Enter a valid 10-digit mobile number")
                String phone,
        @NotNull Long testId,
        LocalDate orderDate) {
}
