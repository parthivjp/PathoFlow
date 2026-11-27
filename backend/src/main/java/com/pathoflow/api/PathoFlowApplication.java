package com.pathoflow.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Starts the PathoFlow REST API and its embedded Tomcat server. */
@SpringBootApplication
public class PathoFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(PathoFlowApplication.class, args);
    }
}
