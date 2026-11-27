package com.pathoflow.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Stores a reusable pathology test definition and its reference information. */
@Entity
@Table(name = "pathology_tests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PathologyTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false, length = 50)
    private String sampleType;

    @Column(nullable = false, length = 200)
    private String normalRange;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
}
