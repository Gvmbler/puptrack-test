import { AuthStorage } from './authStorage';

// Use relative URLs for API routes in Expo Router
const API_BASE_URL = `http://${process.env.EXPO_PUBLIC_API_SERVER_IP || '192.168.1.44'}:3000/api`;
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private async getAuthHeaders(): Promise<HeadersInit> {
    const token = await AuthStorage.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Public method to get auth token for external use
  async getAuthToken(): Promise<string | null> {
    return await AuthStorage.getToken();
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
      const contentType = response.headers.get('content-type');
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text);
        return {
          success: false,
          error: 'Server returned invalid response format'
        };
      }

      const data = await response.json();
      
      if (response.status === 401) {
        // Token expired or invalid - clear auth data
        await AuthStorage.clearAuth();
        return {
          success: false,
          error: 'Sesión expirada. Por favor inicia sesión nuevamente.'
        };
      }

      if (!response.ok) {
        return {
          success: false,
          error: data.message || data.error || 'Error en la solicitud'
        };
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message
      };
    } catch (error) {
      console.error('Response parsing error:', error);
      return {
        success: false,
        error: 'Error de conexión. Verifica tu internet.'
      };
    }
  }

  async post<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      console.log(`Making POST request to: ${API_BASE_URL}${endpoint}`);
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error('POST request error:', error);
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      console.log(`Making GET request to: ${API_BASE_URL}${endpoint}`);
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers,
      });

      console.log(`Response status: ${response.status}`);
      return this.handleResponse<T>(response);
    } catch (error) {
      console.error('GET request error:', error);
      return {
        success: false,
        error: `Error de red: ${error instanceof Error ? error.message : 'Intenta nuevamente.'}`
      };
    }
  }

  async put<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      console.log(`Making PUT request to: ${API_BASE_URL}${endpoint}`);
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body),
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error('PUT request error:', error);
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      console.log(`Making DELETE request to: ${API_BASE_URL}${endpoint}`);
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error('DELETE request error:', error);
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  // Authentication specific methods
  async login(credentials: { email?: string; phone?: string; password: string }): Promise<ApiResponse<{ token: string }>> {
    const response = await this.post<{ token: string }>('/auth/login', credentials);
    
    if (response.success && response.data?.token) {
      await AuthStorage.setToken(response.data.token);
      if (credentials.email) {
        await AuthStorage.setUserEmail(credentials.email);
      }
    }
    
    return response;
  }

  async register(userData: { email?: string; phone?: string; password: string }): Promise<ApiResponse<{ token: string }>> {
    const response = await this.post<{ token: string }>('/auth/register', userData);
    
    if (response.success && response.data?.token) {
      await AuthStorage.setToken(response.data.token);
      if (userData.email) {
        await AuthStorage.setUserEmail(userData.email);
      }
    }
    
    return response;
  }

  async logout(): Promise<void> {
    await AuthStorage.clearAuth();
  }

  // User profile methods
  async getUserProfile(): Promise<ApiResponse<any>> {
    return this.get('/users/profile');
  }

  async updateUserProfile(profileData: any): Promise<ApiResponse> {
    return this.put('/users/profile', profileData);
  }

  // Pet management methods
  async createPet(petData: any): Promise<ApiResponse<{ petId: number }>> {
    return this.post<{ petId: number }>('/pets/create', petData);
  }

  async getUserPets(): Promise<ApiResponse<{ pets: any[] }>> {
    return this.get<{ pets: any[] }>('/pets/user-pets');
  }

  async updatePet(petId: number, petData: any): Promise<ApiResponse> {
    return this.put(`/pets/${petId}`, petData);
  }

  async deletePet(petId: number): Promise<ApiResponse> {
    return this.delete(`/pets/${petId}`);
  }

  // Missing pet reports
  async createMissingPetReport(reportData: any): Promise<ApiResponse<{ reportId: string }>> {
    return this.post<{ reportId: string }>('/reports', reportData);
  }

  async getUserMissingReports(): Promise<ApiResponse<{ reports: any[] }>> {
    return this.get<{ reports: any[] }>('/reports/missing/user');
  }

  async getUserSightedReports(): Promise<ApiResponse<{ reports: any[] }>> {
    return this.get<{ reports: any[] }>('/reports/sighted/user');
  }

  async getReport(reportId: string): Promise<ApiResponse<any>> {
    return this.get(`/reports/${reportId}`);
  }

  async deleteReport(reportId: string): Promise<ApiResponse> {
    return this.delete(`/reports/${reportId}`);
  }

  async markPetAsReturned(reportId: string): Promise<ApiResponse> {
    return this.put(`/reports/${reportId}/returned`, {});
  }

  // Comments
  async addComment(reportId: string, comment: string): Promise<ApiResponse<any>> {
    return this.post(`/reports/${reportId}/comments`, { comment });
  }

  async getComments(reportId: string): Promise<ApiResponse<{ comments: any[] }>> {
    return this.get(`/reports/${reportId}/comments`);
  }

  async pinComment(commentId: string): Promise<ApiResponse> {
    return this.put(`/comments/${commentId}/pin`, {});
  }

  // Debug method to test connection
  async testConnection(): Promise<ApiResponse> {
    try {
      console.log(`Testing connection to: ${API_BASE_URL}/health`);
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log(`Health check response status: ${response.status}`);
      const data = await response.json();
      console.log('Health check response:', data);

      return {
        success: response.ok,
        data: data,
        error: response.ok ? undefined : 'Server not responding'
      };
    } catch (error) {
      console.error('Connection test error:', error);
      return {
        success: false,
        error: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

export const apiClient = new ApiClient();