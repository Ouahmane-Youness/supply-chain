package org.supplychain.mysupply.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import org.supplychain.mysupply.security.dto.LoginRequest;
import org.supplychain.mysupply.security.dto.LoginResponse;
import org.supplychain.mysupply.security.dto.RefreshTokenRequest;
import org.supplychain.mysupply.security.dto.RegisterRequest;
import org.supplychain.mysupply.security.repository.RefreshTokenRepository;
import org.supplychain.mysupply.user.enums.Role;
import org.supplychain.mysupply.user.repository.UserRepository;

import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(locations = "classpath:application-test.properties")
@Transactional
class AuthenticationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @BeforeEach
    void setUp() {
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void testRegisterUser_Success() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "John",
                "Doe",
                "john@test.com",
                "password123",
                Role.ADMIN
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("User registered successfully"));
    }

    @Test
    void testRegisterUser_DuplicateEmail() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "John",
                "Doe",
                "john@test.com",
                "password123",
                Role.ADMIN
        );

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }

    @Test
    void testRegisterUser_InvalidEmail() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "John",
                "Doe",
                "invalid-email",
                "password123",
                Role.ADMIN
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }

    @Test
    void testRegisterUser_ShortPassword() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "John",
                "Doe",
                "john@test.com",
                "123",
                Role.ADMIN
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }

    @Test
    void testLogin_Success() throws Exception {
        registerTestUser("john@test.com", "password123");

        LoginRequest loginRequest = new LoginRequest("john@test.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists())
                .andExpect(jsonPath("$.refreshToken").exists())
                .andExpect(jsonPath("$.email").value("john@test.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.tokenType").value("Bearer"));
    }

    @Test
    void testLogin_WrongPassword() throws Exception {
        registerTestUser("john@test.com", "password123");

        LoginRequest loginRequest = new LoginRequest("john@test.com", "wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testLogin_NonExistentUser() throws Exception {
        LoginRequest loginRequest = new LoginRequest("nonexistent@test.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testAccessProtectedEndpoint_WithValidToken() throws Exception {
        registerTestUser("john@test.com", "password123");
        String token = loginAndGetAccessToken("john@test.com", "password123");

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + token))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    void testAccessProtectedEndpoint_WithoutToken() throws Exception {
        mockMvc.perform(get("/api/users"))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testAccessProtectedEndpoint_WithInvalidToken() throws Exception {
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer invalid-token"))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testRefreshToken_Success() throws Exception {
        registerTestUser("john@test.com", "password123");
        LoginResponse loginResponse = loginAndGetResponse("john@test.com", "password123");

        RefreshTokenRequest refreshRequest = new RefreshTokenRequest(loginResponse.getRefreshToken());

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(refreshRequest)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value(notNullValue()))
                .andExpect(jsonPath("$.refreshToken").value(notNullValue()));
    }

    @Test
    void testRefreshToken_OldTokenNoLongerWorks() throws Exception {
        registerTestUser("john@test.com", "password123");
        LoginResponse loginResponse = loginAndGetResponse("john@test.com", "password123");
        String oldRefreshToken = loginResponse.getRefreshToken();

        RefreshTokenRequest refreshRequest = new RefreshTokenRequest(oldRefreshToken);
        mockMvc.perform(post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refreshRequest)));

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(refreshRequest)))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testLogout_Success() throws Exception {
        registerTestUser("john@test.com", "password123");
        LoginResponse loginResponse = loginAndGetResponse("john@test.com", "password123");

        RefreshTokenRequest logoutRequest = new RefreshTokenRequest(loginResponse.getRefreshToken());

        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(logoutRequest)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
    }

    @Test
    void testLogout_CannotRefreshAfterLogout() throws Exception {
        registerTestUser("john@test.com", "password123");
        LoginResponse loginResponse = loginAndGetResponse("john@test.com", "password123");
        String refreshToken = loginResponse.getRefreshToken();

        RefreshTokenRequest logoutRequest = new RefreshTokenRequest(refreshToken);
        mockMvc.perform(post("/api/auth/logout")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(logoutRequest)));

        RefreshTokenRequest refreshRequest = new RefreshTokenRequest(refreshToken);
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(refreshRequest)))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testCompleteAuthenticationFlow() throws Exception {
        String email = "john@test.com";
        String password = "password123";

        registerTestUser(email, password);

        LoginResponse loginResponse = loginAndGetResponse(email, password);
        String accessToken = loginResponse.getAccessToken();
        String refreshToken = loginResponse.getRefreshToken();

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk());

        RefreshTokenRequest refreshRequest = new RefreshTokenRequest(refreshToken);
        MvcResult refreshResult = mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(refreshRequest)))
                .andExpect(status().isOk())
                .andReturn();

        LoginResponse newTokens = objectMapper.readValue(
                refreshResult.getResponse().getContentAsString(),
                LoginResponse.class
        );

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + newTokens.getAccessToken()))
                .andExpect(status().isOk());

        RefreshTokenRequest logoutRequest = new RefreshTokenRequest(newTokens.getRefreshToken());
        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(logoutRequest)))
                .andExpect(status().isOk());
    }

    private void registerTestUser(String email, String password) throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Test",
                "User",
                email,
                password,
                Role.ADMIN
        );

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)));
    }

    private String loginAndGetAccessToken(String email, String password) throws Exception {
        LoginResponse response = loginAndGetResponse(email, password);
        return response.getAccessToken();
    }

    private LoginResponse loginAndGetResponse(String email, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest(email, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        return objectMapper.readValue(responseBody, LoginResponse.class);
    }
}