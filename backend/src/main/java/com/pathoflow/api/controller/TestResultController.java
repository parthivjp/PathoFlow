package com.pathoflow.api.controller;

import com.pathoflow.api.dto.ResultRequest;
import com.pathoflow.api.dto.TestResultResponse;
import com.pathoflow.api.service.TestResultService;
import jakarta.validation.Valid;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Exposes endpoints to record, complete, and view an order's result. */
@RestController
@RequestMapping("/api/orders/{id}/result")
@RequiredArgsConstructor
public class TestResultController {

    private final TestResultService testResultService;

    @PostMapping
    public ResponseEntity<TestResultResponse> create(
            @PathVariable Long id, @Valid @RequestBody ResultRequest request) {
        TestResultResponse created = testResultService.create(id, request);
        return ResponseEntity.created(URI.create("/api/orders/" + id + "/result")).body(created);
    }

    @GetMapping
    public TestResultResponse findByOrderId(@PathVariable Long id) {
        return testResultService.findByOrderId(id);
    }
}
