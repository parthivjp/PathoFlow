package com.pathoflow.api.service;

import com.pathoflow.api.dto.ResultRequest;
import com.pathoflow.api.dto.TestResultResponse;
import com.pathoflow.api.entity.OrderStatus;
import com.pathoflow.api.entity.TestOrder;
import com.pathoflow.api.entity.TestResult;
import com.pathoflow.api.exception.DuplicateResourceException;
import com.pathoflow.api.exception.ResourceNotFoundException;
import com.pathoflow.api.repository.TestOrderRepository;
import com.pathoflow.api.repository.TestResultRepository;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Saves and retrieves results while atomically completing their orders. */
@Service
@Transactional
public class TestResultService {

    private static final ZoneId LAB_ZONE = ZoneId.of("Asia/Kolkata");
    private final TestOrderRepository orderRepository;
    private final TestResultRepository resultRepository;

    public TestResultService(
            TestOrderRepository orderRepository,
            TestResultRepository resultRepository) {
        this.orderRepository = orderRepository;
        this.resultRepository = resultRepository;
    }

    public TestResultResponse create(Long orderId, ResultRequest request) {
        TestOrder order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (order.getStatus() == OrderStatus.COMPLETED
                || resultRepository.findByOrder_Id(orderId).isPresent()) {
            throw new DuplicateResourceException("Result already entered for this order");
        }

        TestResult result = new TestResult(
                null,
                order,
                request.resultValue().trim(),
                request.technicianNotes() == null ? null : request.technicianNotes().trim(),
                "COMPLETED",
                LocalDateTime.now(LAB_ZONE));
        TestResult savedResult = resultRepository.save(result);
        order.setStatus(OrderStatus.COMPLETED);
        orderRepository.save(order);

        return toResponse(savedResult);
    }

    @Transactional(readOnly = true)
    public TestResultResponse findByOrderId(Long orderId) {
        return resultRepository.findByOrder_Id(orderId)
                .map(this::toResponse)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Result not available for this order"));
    }

    private TestResultResponse toResponse(TestResult result) {
        return new TestResultResponse(
                result.getId(),
                result.getOrder().getId(),
                result.getResultValue(),
                result.getTechnicianNotes(),
                result.getStatus(),
                result.getCompletedAt());
    }
}
