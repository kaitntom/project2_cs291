import type {
  AuthService,
  RegisterRequest,
  User,
  AuthServiceConfig,
} from '@/types';
import TokenManager from '@/services/TokenManager';

/**
 * API-based implementation of AuthService
 * Uses fetch for HTTP requests
 */
export class ApiAuthService implements AuthService {
  private baseUrl: string;
  private tokenManager: TokenManager;

  constructor(config: AuthServiceConfig) {
    this.baseUrl = config.baseUrl || 'http://localhost:3001';
    this.tokenManager = TokenManager.getInstance();
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // TODO: Implement the makeRequest helper method
    // This should:
    // 1. Construct the full URL using this.baseUrl and endpoint
    const url = `${this.baseUrl}${endpoint}`;
    // 2. Set up default headers including 'Content-Type': 'application/json'
    const default_headers = {'Content-Type': 'application/json'};
    const headers = { ...default_headers, ...options.headers};
    // 3. Use {credentials: 'include'} for session cookies
    const sess = { ...options, headers, credentials: 'include'};
    // 4. Make the fetch request with the provided options
    const response = await fetch(url, sess);
    // 5. Handle non-ok responses by throwing an error with status and message
    if (!response.ok) {
      let message = `${response.status}`;
      try {
        const data = await response.json();
        if (data.error) {
          message = `${response.status} ${data.error}`;
        } else if (Array.isArray(data.errors)) {
          message = `${response.status} ${data.errors.join(', ')}`;
        }
      } catch {
        const text = await response.text();
        if (text) message = `${response.status} ${text}`;
      }
    
      throw new Error(message);
    }
    // 6. Return the parsed JSON response
    
    try {
      return (await response.json()) as T;
    } catch {
      return {} as T;
    }

    //throw new Error('makeRequest method not implemented');
  }

  async login(username: string, password: string): Promise<User> {
    // TODO: Implement login method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{user: User; token: string}>('/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ username, password}),
      });
    // 2. Store the token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token);
    // 3. Return the user object
    return response.user;
    //
    // See API_SPECIFICATION.md for endpoint details

    
    //throw new Error('login method not implemented');
  }

  async register(userData: RegisterRequest): Promise<User> {
    // TODO: Implement register method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{user: User; token: string}>('/auth/register',
      { method: 'POST',
        body: JSON.stringify(userData),});
    // 2. Store the token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token);
    // 3. Return the user object
    return response.user;
    //
    // See API_SPECIFICATION.md for endpoint details

    //throw new Error('register method not implemented');
  }

  async logout(): Promise<void> {
    // TODO: Implement logout method
    // This should: 
    try {
    // 1. Make a request to the appropriate endpoint
      await this.makeRequest('/auth/logout', {method: 'POST'});
    } catch (error) {
    // 2. Handle errors gracefully (continue with logout even if API call fails)
      console.warn('error: Failed to logout but still continuing', error);
    } finally {
    // 3. Clear the token using this.tokenManager.clearToken()
      this.tokenManager.clearToken();
    }
    //
    // See API_SPECIFICATION.md for endpoint details

  }

  async refreshToken(): Promise<User> {
    // TODO: Implement refreshToken method
    // This should:
    // 1. Make a request to the appropriate endpoint
    const response = await this.makeRequest<{user: User; token: string}>('/auth/refresh',
      {method: 'POST'}
    );
    // 3. Update the stored token using this.tokenManager.setToken(response.token)
    this.tokenManager.setToken(response.token);
    // 4. Return the user object
    return response.user;
    //
    // See API_SPECIFICATION.md for endpoint details

    //throw new Error('refreshToken method not implemented');
  }

  async getCurrentUser(): Promise<User | null> {
    // TODO: Implement getCurrentUser method
    // This should:
    try {
    // 1. Make a request to the appropriate endpoint
      const user = await this.makeRequest<User>('/auth/me', {method: 'GET'});
    // 2. Return the user object if successful
      return user;
    } catch (error) {
    // 3. If the request fails (e.g., session invalid), clear the token and return null
      console.warn('error, cannot get current user', error);
      this.tokenManager.clearToken();
      return null;
    }
    //
    // See API_SPECIFICATION.md for endpoint details

    //throw new Error('getCurrentUser method not implemented');
  }
}
