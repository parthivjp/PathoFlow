package com.pathoflow.api.service;

import com.pathoflow.api.dto.OrderRequest;
import com.pathoflow.api.entity.OrderStatus;
import com.pathoflow.api.entity.PathologyTest;
import com.pathoflow.api.entity.TestOrder;
import com.pathoflow.api.exception.ResourceNotFoundException;
import com.pathoflow.api.repository.PathologyTestRepository;
import com.pathoflow.api.repository.TestOrderRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Creates, numbers, and queries patient test orders. */
@Service
@Transactional
public class TestOrderService {

    private static final DateTimeFormatter ORDER_DATE_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final ZoneId LAB_ZONE = ZoneId.of("Asia/Kolkata");
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "id");
    private final TestOrderRepository orderRepository;
    private final PathologyTestRepository testRepository;

    public TestOrderService(
            TestOrderRepository orderRepository,
            PathologyTestRepository testRepository) {
        this.orderRepository = orderRepository;
        this.testRepository = testRepository;
    }

    public TestOrder create(OrderRequest request) {
        PathologyTest test = testRepository.findById(request.testId())
                .orElseThrow(() -> new ResourceNotFoundException("Test not found"));
        LocalDate orderDate =
                request.orderDate() == null ? LocalDate.now(LAB_ZONE) : request.orderDate();

        TestOrder order = new TestOrder(
                null,
                null,
                request.patientName().trim(),
                request.phone().trim(),
                test,
                orderDate,
                OrderStatus.PENDING);

        TestOrder savedOrder = orderRepository.saveAndFlush(order);
        savedOrder.setOrderNumber(
                "ORD-" + orderDate.format(ORDER_DATE_FORMAT) + "-"
                        + String.format(Locale.ROOT, "%04d", savedOrder.getId()));
        return orderRepository.save(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<TestOrder> findToday() {
        return orderRepository.findByOrderDate(LocalDate.now(LAB_ZONE), NEWEST_FIRST);
    }

    @Transactional(readOnly = true)
    public TestOrder findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }
}
