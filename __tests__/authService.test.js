import { jest } from "@jest/globals";
import bcrypt from "bcrypt";

jest.unstable_mockModule("../repositories/usersRepository.js", () => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findEmailsByIds: jest.fn(async () => []),
}));

const usersRepository = await import("../repositories/usersRepository.js");
const { signup, login } = await import("../services/authService.js");

beforeEach(() => {
  jest.clearAllMocks();
});

describe("authService", () => {
  test("signup rejects an email that is already registered", async () => {
    usersRepository.findByEmail.mockResolvedValue({
      _id: "u1",
      email: "taken@umass.edu",
    });

    const result = await signup({
      email: "taken@umass.edu",
      password: "secret123",
    });

    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(409);
    expect(usersRepository.create).not.toHaveBeenCalled();
  });

  test("signup saves a hashed password, never the plain one", async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    usersRepository.create.mockImplementation(async (data) => ({
      _id: "u2",
      ...data,
    }));

    const result = await signup({
      email: "new@umass.edu",
      password: "secret123",
    });

    expect(result.ok).toBe(true);
    const saved = usersRepository.create.mock.calls[0][0];
    expect(saved.passwordHash).not.toBe("secret123");
    expect(await bcrypt.compare("secret123", saved.passwordHash)).toBe(true);
    expect(result.value).not.toHaveProperty("passwordHash");
  });

  test("login rejects a wrong password with a 401", async () => {
    usersRepository.findByEmail.mockResolvedValue({
      _id: "u3",
      email: "user@umass.edu",
      passwordHash: await bcrypt.hash("rightpass", 4),
    });

    const result = await login({
      email: "user@umass.edu",
      password: "wrongpass",
    });

    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(401);
  });
});
