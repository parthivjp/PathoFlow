package com.pathoflow.api.controller;

import com.pathoflow.api.dto.OrderRequest;
import com.pathoflow.api.entity.TestOrder;
import com.pathoflow.api.service.TestOrderService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Exposes REST endpoints for creating and retrieving patient test orders. */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class TestOrderController {

    private final TestOrderService testOrderService;

    @PostMapping
    public ResponseEntity<TestOrder> create(@Valid @RequestBody OrderRequest request) {
        TestOrder created = testOrderService.create(request);
        return ResponseEntity.created(URI.create("/api/orders/" + created.getId())).body(created);
    }

    @GetMapping("/today")
    public List<TestOrder> findToday() {
        return testOrderService.findToday();
    }

    @GetMapping("/{id}")
    public TestOrder findById(@PathVariable Long id) {
        return testOrderService.findById(id);
    }
}
