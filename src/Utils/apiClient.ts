import { AuthStorage } from './authStorage';

const API_BASE_URL = 'http://192.168.100.10:3000/api';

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

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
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
        data: data,
        message: data.message
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error de conexión. Verifica tu internet.'
      };
    }
  }

  async post<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  async put<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body),
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      return {
        success: false,
        error: 'Error de red. Intenta nuevamente.'
      };
    }
  }

  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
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
}

export const apiClient = new ApiClient();