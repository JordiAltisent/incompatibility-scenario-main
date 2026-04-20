package com.nttdata.backend.configurations;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CORSConfig {
    @Autowired
    private Environment mEnv;

    /**
     * Configures CORS settings for the application.
     * Allows requests from the production and local frontend URLs.
     *
     * @return a WebMvcConfigurer with CORS mappings
     */
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        String prodFrontendURL = mEnv.getProperty("incompatibility.scenario.frontend.url");

        return new WebMvcConfigurer() {
            /**
             * Adds CORS mappings to allow specific origins and HTTP methods.
             */
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins(prodFrontendURL)
                        .allowedMethods("GET", "POST", "PUT", "DELETE");
            }
        };
    }
}
