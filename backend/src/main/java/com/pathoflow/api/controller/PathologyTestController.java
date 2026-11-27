package com.pathoflow.api.controller;

import com.pathoflow.api.dto.TestRequest;
import com.pathoflow.api.entity.PathologyTest;
import com.pathoflow.api.service.PathologyTestService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Exposes REST endpoints for creating, listing, and searching pathology tests. */
@RestController
@RequestMapping("/api/tests")
@RequiredArgsConstructor
public class PathologyTestController {

    private final PathologyTestService pathologyTestService;

    @PostMapping
    public ResponseEntity<PathologyTest> create(@Valid @RequestBody TestRequest request) {
        PathologyTest created = pathologyTestService.create(request);
        return ResponseEntity.created(URI.create("/api/tests/" + created.getId())).body(created);
    }

    @GetMapping
    public List<PathologyTest> findAll(@RequestParam(required = false) String name) {
        return pathologyTestService.findAll(name);
    }
}
