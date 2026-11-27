package com.pathoflow.api.dto;

import java.time.LocalDateTime;

/** Exposes result details without serializing the linked order entity. */
public record TestResultResponse(
        Long id,
        Long orderId,
        String resultValue,
        String technicianNotes,
        String status,
        LocalDateTime completedAt) {
}
