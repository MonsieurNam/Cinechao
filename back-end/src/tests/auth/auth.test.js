const axios = require("axios");
const { faker } = require("@faker-js/faker");
const environment = require("../../config/environment");

const API_BASE_URL = environment.API_AUTH_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  validateStatus: (status) => status < 500, // Do not throw on 4xx errors
});

describe("Authentication API Flow", () => {
  let testUser;
  let accessToken;
  let refreshToken;

  beforeAll(() => {
    // Generate a unique user for each test run
    testUser = {
      username:
        faker.internet
          .userName()
          .replace(/[^a-zA-Z0-9]/g, "")
          .toLowerCase() + Math.floor(Math.random() * 1000),
      email: faker.internet.email().toLowerCase(),
      password: "password123",
      newPassword: "newPassword456",
      fullName: faker.person.fullName(),
    };
  });

  it("should register a new user successfully", async () => {
    const { username, email, password, fullName } = testUser;
    const response = await apiClient.post("/register", {
      username,
      email,
      password,
      fullName,
      confirmPassword: password,
    });
    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.user.username).toBe(testUser.username);
  });

  it("should not allow registering with an existing username", async () => {
    const { username, email, password, fullName } = testUser;
    const response = await apiClient.post("/register", {
      username,
      email: faker.internet.email().toLowerCase(), // Use a new email to isolate username error
      password,
      fullName,
      confirmPassword: password,
    });
    expect(response.status).toBe(400);
    // This assertion is tricky because the error message comes from the service, not validator
    // A better check might be for the presence of the error object
    expect(response.data.error).toBeDefined();
  });

  it("should login the new user successfully", async () => {
    const response = await apiClient.post("/login", {
      username: testUser.username,
      password: testUser.password,
    });
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.accessToken).toBeDefined();
    expect(response.data.data.refreshToken).toBeDefined();
    accessToken = response.data.data.accessToken;
    refreshToken = response.data.data.refreshToken;
  });

  it("should fail to login with incorrect password", async () => {
    const response = await apiClient.post("/login", {
      username: testUser.username,
      password: "wrongpassword",
    });
    expect(response.status).toBe(401);
  });

  describe("Authenticated Routes", () => {
    let authApiClient;

    beforeAll(() => {
      authApiClient = axios.create({
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${accessToken}` },
        validateStatus: (status) => status < 500,
      });
    });

    it("should get user profile successfully", async () => {
      const response = await authApiClient.get("/profile");
      expect(response.status).toBe(200);
      expect(response.data.data.username).toBe(testUser.username);
    });

    it("should fail to get profile without token", async () => {
      const response = await apiClient.get("/profile"); // Use client without auth
      expect(response.status).toBe(401);
    });

    it("should update user profile", async () => {
      const newFullName = "Updated Full Name";
      const response = await authApiClient.put("/profile", {
        full_name: newFullName,
      });
      expect(response.status).toBe(200);
      expect(response.data.data.full_name).toBe(newFullName);
    });

    it("should change the password successfully", async () => {
      const response = await authApiClient.put("/change-password", {
        currentPassword: testUser.password,
        newPassword: testUser.newPassword,
        confirmPassword: testUser.newPassword,
      });
      expect(response.status).toBe(200);
      expect(response.data.message).toBe("Password changed successfully.");
    });

    it("should logout successfully", async () => {
      const response = await authApiClient.post("/logout");
      expect(response.status).toBe(200);
    });
  });

  it("should be able to login with the new password", async () => {
    const response = await apiClient.post("/login", {
      username: testUser.username,
      password: testUser.newPassword,
    });
    expect(response.status).toBe(200);
    expect(response.data.data.accessToken).toBeDefined();
  });

  it("should fail to login with the old password", async () => {
    const response = await apiClient.post("/login", {
      username: testUser.username,
      password: testUser.password,
    });
    expect(response.status).toBe(401);
  });
});
