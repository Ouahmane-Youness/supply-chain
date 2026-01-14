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
import org.springframework.transaction.annotation.Transactional;
import org.supplychain.mysupply.security.dto.RegisterRequest;
import org.supplychain.mysupply.user.enums.Role;
import org.supplychain.mysupply.user.repository.UserRepository;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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

        @BeforeEach
        void setUp() {
                userRepository.deleteAll();
        }

        @Test
        void testRegisterUser_Success() throws Exception {
                RegisterRequest request = new RegisterRequest(
                                "John",
                                "Doe",
                                "john@test.com",
                                "password123",
                                Role.ADMIN);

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
                                Role.ADMIN);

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
                                Role.ADMIN);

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
                                Role.ADMIN);

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andDo(print())
                                .andExpect(status().isBadRequest());
        }

        @Test
        void testAccessProtectedEndpoint_WithValidCredentials() throws Exception {
                registerTestUser("john@test.com", "password123");

                mockMvc.perform(get("/api/users")
                                .with(httpBasic("john@test.com", "password123")))
                                .andDo(print())
                                .andExpect(status().isOk());
        }

        @Test
        void testAccessProtectedEndpoint_WithoutCredentials() throws Exception {
                mockMvc.perform(get("/api/users"))
                                .andDo(print())
                                .andExpect(status().isUnauthorized());
        }

        @Test
        void testAccessProtectedEndpoint_WithInvalidCredentials() throws Exception {
                registerTestUser("john@test.com", "password123");

                mockMvc.perform(get("/api/users")
                                .with(httpBasic("john@test.com", "wrongpassword")))
                                .andDo(print())
                                .andExpect(status().isUnauthorized());
        }

        private void registerTestUser(String email, String password) throws Exception {
                // Manually save user to avoid using the controller for setup if needed,
                // but here we use repository directly to ensure state is clean and ready.
                // Actually, let's use the repository directly as in the original test it was
                // calling the register endpoint
                // or helper method. The helper method `registerTestUser` below uses the
                // controller.

                // However, for Basic Auth test, we need the user to exist in the DB with
                // encoded password.
                // The register endpoint does that.

                // Let's stick to the consistent approach.

                RegisterRequest request = new RegisterRequest(
                                "Test",
                                "User",
                                email,
                                password,
                                Role.ADMIN);

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isCreated());
        }
}