package com.klu.auth.service;

import com.klu.auth.entity.User;
import com.klu.auth.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================
    // REGISTER USER
    // =========================

    public User register(User user) {

        // Check username
        if (userRepository.existsByUsername(
                user.getUsername())) {

            throw new RuntimeException(
                    "Username already exists"
            );
        }

        // Check email
        if (userRepository.existsByEmail(
                user.getEmail())) {

            throw new RuntimeException(
                    "Email already exists"
            );
        }

        // Default role
        if (user.getRole() == null ||
                user.getRole().isBlank()) {

            user.setRole("USER");
        }

        // Encrypt password
        String encryptedPassword =
                passwordEncoder.encode(
                        user.getPassword()
                );

        user.setPassword(encryptedPassword);

        // Save user
        User savedUser =
                userRepository.save(user);

        // Do not return password
        savedUser.setPassword(null);

        return savedUser;
    }
}