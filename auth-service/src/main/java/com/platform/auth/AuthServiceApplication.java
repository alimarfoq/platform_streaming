package com.platform.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AuthServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
    
    @org.springframework.context.annotation.Bean
    public org.springframework.boot.CommandLineRunner initAdmin(
            com.platform.auth.repository.UserRepository userRepository,
            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByUsername("admin")) {
                com.platform.auth.model.User admin = new com.platform.auth.model.User();
                admin.setUsername("admin");
                admin.setEmail("admin@platform.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setFirstName("Super");
                admin.setLastName("Admin");
                admin.setRole(com.platform.auth.model.User.Role.ADMIN);
                userRepository.save(admin);
                System.out.println("Admin user created successfully");
            }
        };
    }
}





