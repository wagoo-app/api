import type { paths } from './types';

/**
 * Type utilitaire pour extraire la réponse JSON de succès (200) 
 * à partir des types générés par openapi-typescript.
 */
export type GetResponse<T extends keyof paths> = paths[T] extends {
  get: {
    responses: {
      '200': {
        content: {
          'application/json': infer U;
        };
      };
    };
  };
}
  ? U
  : never;

/**
 * Classe d'erreur personnalisée pour centraliser les erreurs HTTP de l'API Wagoo.
 */
export class WagooApiError extends Error {
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'WagooApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Client SDK pour l'API Wagoo.
 * Conçu pour un usage côté serveur (Next.js App Router).
 */
export class WagooClient {
  private baseUrl: string;
  private apiKey: string;

  /**
   * @param baseUrl L'URL de base de l'API (ex: https://api.cms.wagoo.app/api/v1)
   * @param apiKey  La clé d'API Better-Auth
   */
  constructor(baseUrl: string, apiKey: string) {
    // Suppression du slash de fin éventuel
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
  }

  /**
   * Méthode privée pour centraliser les appels fetch et la gestion des erreurs.
   */
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = new Headers(options?.headers);

    // Injection de l'API Key sous format Bearer pour Better-Auth
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${this.apiKey}`);
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorData: unknown;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }

      switch (response.status) {
        case 401:
          throw new WagooApiError(`Non autorisé - Clé API invalide ou manquante.`, 401, errorData);
        case 404:
          throw new WagooApiError(`Ressource non trouvée.`, 404, errorData);
        case 500:
          throw new WagooApiError(`Erreur interne du serveur.`, 500, errorData);
        default:
          throw new WagooApiError(`Erreur HTTP ${response.status}`, response.status, errorData);
      }
    }

    return response.json() as Promise<T>;
  }

  // ==========================================
  // PROJECTS
  // ==========================================

  public async getProject(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}'>>(`/projects/${projectId}`, options);
  }

  public async getProjectInfos(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/infos'>>(`/projects/${projectId}/infos`, options);
  }

  // ==========================================
  // EVENTS : MUSIC
  // ==========================================

  public async getMusicEvents(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/events/music'>>(`/projects/${projectId}/events/music`, options);
  }

  public async getEventArtists(projectId: string, eventId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/events/music/{eventId}/artists'>>(`/projects/${projectId}/events/music/${eventId}/artists`, options);
  }

  public async getEventStages(projectId: string, eventId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/events/music/{eventId}/stages'>>(`/projects/${projectId}/events/music/${eventId}/stages`, options);
  }

  public async getEventSchedules(projectId: string, eventId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/events/music/{eventId}/schedules'>>(`/projects/${projectId}/events/music/${eventId}/schedules`, options);
  }

  // ==========================================
  // REVIEWS
  // ==========================================

  public async getProjectReviews(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/reviews'>>(`/projects/${projectId}/reviews`, options);
  }

  // ==========================================
  // BLOGS & POSTS
  // ==========================================

  public async getProjectBlogs(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/blogs'>>(`/projects/${projectId}/blogs`, options);
  }

  public async getBlogPosts(projectId: string, blogId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/blogs/{blogId}/posts'>>(`/projects/${projectId}/blogs/${blogId}/posts`, options);
  }

  // ==========================================
  // CATEGORIES
  // ==========================================

  public async getCategories(projectId: string, options?: RequestInit) {
    return this.request<GetResponse<'/projects/{projectId}/categories'>>(`/projects/${projectId}/categories`, options);
  }
}
