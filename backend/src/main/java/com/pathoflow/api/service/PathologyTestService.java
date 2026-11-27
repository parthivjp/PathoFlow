package com.pathoflow.api.service;

import com.pathoflow.api.dto.TestRequest;
import com.pathoflow.api.entity.PathologyTest;
import com.pathoflow.api.exception.DuplicateResourceException;
import com.pathoflow.api.repository.PathologyTestRepository;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Applies test catalog rules and delegates test persistence to its repository. */
@Service
@Transactional
public class PathologyTestService {

    private static final Sort NAME_ASC = Sort.by(Sort.Direction.ASC, "name");
    private final PathologyTestRepository testRepository;

    public PathologyTestService(PathologyTestRepository testRepository) {
        this.testRepository = testRepository;
    }

    public PathologyTest create(TestRequest request) {
        String code = request.code().trim().toUpperCase(java.util.Locale.ROOT);
        if (testRepository.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Test code already exists");
        }

        PathologyTest test = new PathologyTest(
                null,
                request.name().trim(),
                code,
                request.sampleType().trim(),
                request.normalRange().trim(),
                request.price());

        try {
            return testRepository.saveAndFlush(test);
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateResourceException("Test code already exists");
        }
    }

    @Transactional(readOnly = true)
    public List<PathologyTest> findAll(String name) {
        if (name == null || name.isBlank()) {
            return testRepository.findAll(NAME_ASC);
        }
        return testRepository.findByNameContainingIgnoreCase(name.trim(), NAME_ASC);
    }
}
