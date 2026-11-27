package com.pathoflow.api.config;

import com.pathoflow.api.entity.PathologyTest;
import com.pathoflow.api.repository.PathologyTestRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Seeds the initial pathology catalog only when the table has no tests. */
@Configuration
public class SeedDataConfig {

    @Bean
    CommandLineRunner seedPathologyTests(PathologyTestRepository repository) {
        return args -> {
            if (repository.count() != 0) {
                return;
            }

            repository.saveAll(List.of(
                    test("Complete Blood Count", "CBC", "Blood", "4.5-11.0 x10^3/uL (WBC)", "350.00"),
                    test("Fasting Blood Sugar", "FBS", "Blood", "70-100 mg/dL", "120.00"),
                    test("Lipid Profile", "LIPID", "Serum", "Total Cholesterol < 200 mg/dL", "650.00"),
                    test("Thyroid Stimulating Hormone", "TSH", "Serum", "0.4-4.0 mIU/L", "400.00"),
                    test("Urine Routine", "UA", "Urine", "Pale yellow, clear, pH 4.5-8.0", "150.00"),
                    test("Glycated Hemoglobin", "HBA1C", "Blood", "Below 5.7 %", "500.00")));
        };
    }

    private PathologyTest test(
            String name, String code, String sampleType, String normalRange, String price) {
        return new PathologyTest(
                null, name, code, sampleType, normalRange, new BigDecimal(price));
    }
}
