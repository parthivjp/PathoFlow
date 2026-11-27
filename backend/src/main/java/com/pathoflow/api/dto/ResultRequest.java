package com.pathoflow.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Validates a technician's result value and optional notes. */
public record ResultRequest(
        @NotBlank @Size(max = 100) String resultValue,
        @Size(max = 500) String technicianNotes) {
}
