package com.restaurante.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${cors.originPatterns:http://localhost:3000}")
    private String corsOriginPatterns;

    @Override
    public void addCorsMappings(@SuppressWarnings("null") CorsRegistry registry) {
        @SuppressWarnings("unused")
        String[] allowedOrigins = corsOriginPatterns.split(",");
        
        registry.addMapping("/**")
                .allowedOrigins("*") // MUDEI PARA * (permite todas as origens)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
                .allowedHeaders("*")
                .allowCredentials(false); // MUDEI PARA false
    }
}