package org.supplychain.mysupply.security.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.supplychain.mysupply.security.dto.*;
import org.supplychain.mysupply.user.repository.UserRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthenticationService {

    private final UserRepository userRepository;

    public MessageResponse register(RegisterRequest request) {
        // Registration should be done via Keycloak
        throw new UnsupportedOperationException("Registration should be done via Keycloak");
    }

    public AuthResponse login(LoginRequest request) {
        // Login handled by Keycloak
        throw new UnsupportedOperationException("Login should be done via Keycloak");
    }
}