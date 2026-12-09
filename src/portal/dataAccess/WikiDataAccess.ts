/**
 * DataAccess layer for Sci-Fi Lore Wiki conforming to Constitution_Brendup.md.
 * All classes and methods are strictly static, adhere to transactional responses,
 * and contain zero unhandled throw statements.
 */

import { ref, set, onValue } from 'firebase/database';
import { db } from '../firebase';
import { BTTF_WIKI_SEED } from '../data/bttf-wiki.seed';
import {
  EONES_WIKI_SEED,
  GOLDEN_21_WIKI_SEED,
} from '../data/multiverse-wiki.seed';
import { ResponseObject } from '../models/Common/TransactionModels';
import {
  WikiArticleBase,
  WikiArticleFilter,
  WikiArticleFind,
  WikiCategoryBase,
} from '../models/Wiki/WikiModels';
import { CampaignDataAccess } from './CampaignDataAccess';

export type WikiThemePreset = 'tech' | 'medieval' | 'prehistoric';

export interface WikiThemeConfig {
  preset: WikiThemePreset;
  accentColor?: string | null;
  buttonColor?: string | null;
}

interface WikiFirebasePayload {
  customArticles?: WikiArticleBase[];
  deletedSlugs?: string[];
  folderOrder?: string[];
  overrides?: Record<string, string>;
  theme?: WikiThemeConfig;
}

export class WikiDataAccess {
  /**
   * Synchronizes local wiki state (custom articles, overrides, deleted slugs, folder order)
   * to Firebase Realtime Database so changes persist across browsers and reloads.
   */
  private static syncCampaignToFirebase(campaignID: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;

      const payload: WikiFirebasePayload = {};

      const customRaw = localStorage.getItem(`wiki_custom_articles_${campaignID}`);
      if (customRaw) {
        payload.customArticles = JSON.parse(customRaw);
      }

      const deletedRaw = localStorage.getItem(`wiki_deleted_slugs_${campaignID}`);
      if (deletedRaw) {
        payload.deletedSlugs = JSON.parse(deletedRaw);
      }

      const orderRaw = localStorage.getItem(`wiki_folder_order_${campaignID}`);
      if (orderRaw) {
        payload.folderOrder = JSON.parse(orderRaw);
      }

      const themeRaw = localStorage.getItem(`wiki_theme_${campaignID}`);
      if (themeRaw) {
        payload.theme = JSON.parse(themeRaw);
      }

      const overridePrefix = `wiki_override_${campaignID}_`;
      const overrides: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(overridePrefix)) {
          const slug = key.substring(overridePrefix.length);
          const val = localStorage.getItem(key);
          if (slug && val !== null) {
            overrides[slug] = val;
          }
        }
      }
      if (Object.keys(overrides).length > 0) {
        payload.overrides = overrides;
      }

      const sanitized = JSON.parse(JSON.stringify(payload));
      const wikiRef = ref(db, `wiki/${campaignID}`);
      set(wikiRef, sanitized).catch((err) => {
        console.warn('No se pudo sincronizar la wiki con Firebase:', err);
      });
    } catch (err) {
      console.warn('Error preparando sincronización de wiki:', err);
    }
  }

  /**
   * Subscribes to Firebase Realtime Database updates for a campaign's wiki.
   */
  public static SubscribeCampaignWiki(
    campaignID: string,
    onUpdated: () => void,
  ): () => void {
    const wikiRef = ref(db, `wiki/${campaignID}`);
    return onValue(
      wikiRef,
      (snapshot) => {
        const data = snapshot.val() as WikiFirebasePayload | null;
        if (!data || typeof window === 'undefined' || !window.localStorage) return;

        try {
          if (Array.isArray(data.customArticles)) {
            localStorage.setItem(
              `wiki_custom_articles_${campaignID}`,
              JSON.stringify(data.customArticles),
            );
          }
          if (Array.isArray(data.deletedSlugs)) {
            localStorage.setItem(
              `wiki_deleted_slugs_${campaignID}`,
              JSON.stringify(data.deletedSlugs),
            );
          }
          if (Array.isArray(data.folderOrder)) {
            localStorage.setItem(
              `wiki_folder_order_${campaignID}`,
              JSON.stringify(data.folderOrder),
            );
          }
          if (data.theme && typeof data.theme === 'object') {
            localStorage.setItem(`wiki_theme_${campaignID}`, JSON.stringify(data.theme));
          }
          if (data.overrides && typeof data.overrides === 'object') {
            Object.entries(data.overrides).forEach(([slug, content]) => {
              if (typeof content === 'string') {
                localStorage.setItem(`wiki_override_${campaignID}_${slug}`, content);
              }
            });
          }
          onUpdated();
        } catch (err) {
          console.warn('Error aplicando datos de wiki desde Firebase:', err);
        }
      },
      (err) => {
        console.warn('Error en suscripción de wiki Firebase:', err);
      },
    );
  }

  /**
   * Helper to retrieve all articles for a specific campaign, merging base seeds,
   * dynamically generated fallbacks for custom campaigns, and user created/edited articles.
   */
  public static getArticlesForCampaign(campaignID: string): WikiArticleBase[] {
    let baseArticles: WikiArticleBase[] = [];

    if (campaignID === 'bttf') {
      baseArticles = [...BTTF_WIKI_SEED];
    } else if (campaignID === 'golden-21') {
      const campRes = CampaignDataAccess.Find({ CampaignID: campaignID });
      const title = campRes.Result?.CampaignTitle;
      if (!title || title === 'Proyecto Golden-21: Echo Phase') {
        baseArticles = [...GOLDEN_21_WIKI_SEED];
      }
    } else if (campaignID === 'cronicas-eones') {
      const campRes = CampaignDataAccess.Find({ CampaignID: campaignID });
      const title = campRes.Result?.CampaignTitle;
      if (!title || title === 'Crónicas de los Eones Primordiales') {
        baseArticles = [...EONES_WIKI_SEED];
      }
    }

    if (baseArticles.length === 0) {
      // Dynamic fallback for any campaign registered in CampaignDataAccess (or renamed seed)
      const campRes = CampaignDataAccess.Find({ CampaignID: campaignID });
      if (campRes.CodeNumber === 302 && campRes.Result) {
        const camp = campRes.Result;
        const defaultSlug =
          camp.CampaignWikiHomeSlug || camp.CampaignSlug || camp.CampaignID.toLowerCase();
        baseArticles = [
          {
            ArticleID: `art_${camp.CampaignID}_overview`,
            CampaignID: camp.CampaignID,
            ArticleSlug: defaultSlug,
            ArticleTitle: camp.CampaignTitle,
            ArticleSubtitle: camp.CampaignSystem,
            ArticleCategories: ['Categoría:Lore'],
            ArticleContent: `== ${camp.CampaignTitle} ==\n\n${
              camp.CampaignDescription ||
              'Bienvenido al archivo de expedientes y crónicas de esta campaña.'
            }\n\n=== Expediente de Campaña ===\n\n- **Sistema**: ${camp.CampaignSystem}\n- **Game Master**: ${
              camp.CampaignGameMaster || 'DM'
            }\n- **Fecha de Inicio**: ${camp.CampaignStartDate || 'Por anunciar'}\n- **Jugadores**: ${
              camp.CampaignPlayerCount ?? 'TBD'
            }\n- **Sesiones**: ${camp.CampaignSessionCount ?? 0}\n\n> [!NOTE]\n> Esta campaña cuenta con su propia Wiki modular. Puede agregar nuevos artículos, redactar con el editor visual básico o en código Markdown, e insertar lectores de PDF interactivos con visor Adobe Acrobat.`,
            ArticleInfobox: {
              InfoboxType: 'GENERAL',
              Title: camp.CampaignTitle,
              ImageUrl: camp.CampaignCoverUrl,
              ImageCaption: camp.CampaignSystem,
              Properties: [
                { Key: 'Game Master', Value: camp.CampaignGameMaster },
                { Key: 'Sistema', Value: camp.CampaignSystem },
                { Key: 'Estado', Value: camp.CampaignStatus },
              ],
            },
            ArticleAliases: [camp.CampaignID, camp.CampaignSlug, 'home', 'inicio'],
            ArticleRelatedSlugs: [],
            ArticleIsRedirect: false,
            ArticleRedirectTarget: null,
            LastModified: 'Reciente',
          },
        ];
      }
    }

    // Merge custom articles from localStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const storageKey = `wiki_custom_articles_${campaignID}`;
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const customList: WikiArticleBase[] = JSON.parse(stored);
          if (Array.isArray(customList)) {
            const slugMap = new Map<string, WikiArticleBase>();
            baseArticles.forEach((a) => slugMap.set(a.ArticleSlug, a));
            customList.forEach((a) => {
              if (a && (!a.CampaignID || a.CampaignID === campaignID)) {
                slugMap.set(a.ArticleSlug, a);
              }
            });
            baseArticles = Array.from(slugMap.values());
          }
        }

        // Filter out deleted articles
        const deletedKey = `wiki_deleted_slugs_${campaignID}`;
        const deletedRaw = localStorage.getItem(deletedKey);
        if (deletedRaw) {
          const deletedSlugs: string[] = JSON.parse(deletedRaw);
          if (Array.isArray(deletedSlugs) && deletedSlugs.length > 0) {
            const deletedSet = new Set(deletedSlugs);
            baseArticles = baseArticles.filter((a) => !deletedSet.has(a.ArticleSlug));
          }
        }

        // Apply any single article content override
        baseArticles = baseArticles.map((art) => {
          const overrideKey = `wiki_override_${campaignID}_${art.ArticleSlug}`;
          const savedContent = localStorage.getItem(overrideKey);
          if (savedContent) {
            return {
              ...art,
              ArticleContent: savedContent,
              LastModified: 'Modificado por el Usuario',
            };
          }
          return art;
        });
      } catch {
        // Fallback gracefully
      }
    }

    return baseArticles;
  }

  /**
   * Resolves aliases and redirection targets to canonical slugs.
   */
  public static ResolveAlias(campaignID: string, slugOrAlias: string): string {
    const normalized = slugOrAlias.toLowerCase().trim();
    const articles = this.getArticlesForCampaign(campaignID);

    // Direct slug match
    const direct = articles.find((a) => a.ArticleSlug === normalized);
    if (direct) {
      if (direct.ArticleIsRedirect && direct.ArticleRedirectTarget) {
        return direct.ArticleRedirectTarget;
      }
      return direct.ArticleSlug;
    }

    // Alias or title match
    const aliased = articles.find(
      (a) =>
        a.ArticleAliases.some((al) => al.toLowerCase() === normalized) ||
        a.ArticleTitle.toLowerCase() === normalized,
    );
    if (aliased) {
      if (aliased.ArticleIsRedirect && aliased.ArticleRedirectTarget) {
        return aliased.ArticleRedirectTarget;
      }
      return aliased.ArticleSlug;
    }

    return normalized;
  }

  /**
   * Finds a wiki article by CampaignID and ArticleSlug (resolving aliases automatically).
   */
  public static Find(find: WikiArticleFind): ResponseObject<WikiArticleBase> {
    try {
      const canonicalSlug = this.ResolveAlias(find.CampaignID, find.ArticleSlug);
      const articles = this.getArticlesForCampaign(find.CampaignID);
      const article = articles.find((a) => a.ArticleSlug === canonicalSlug);

      if (!article) {
        return {
          CodeNumber: 404,
          CodeName: 'NotFound',
          Message: `Article '${find.ArticleSlug}' was not found in campaign '${find.CampaignID}'.`,
          ErrorNumber: 404,
          ServerName: 'local-portal',
          Result: null,
        };
      }

      return {
        CodeNumber: 302,
        CodeName: 'Found',
        Message: 'Article found successfully.',
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: article,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error retrieving wiki article.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Lists wiki articles for a campaign with optional category and search filters.
   */
  public static List(filter: WikiArticleFilter): ResponseObject<WikiArticleBase[]> {
    try {
      let articles = this.getArticlesForCampaign(filter.CampaignID);

      // Filter out pure redirects from general listing unless searching
      if (!filter.SearchQuery) {
        articles = articles.filter((a) => !a.ArticleIsRedirect);
      }

      if (filter.Category) {
        const catQuery = filter.Category.toLowerCase();
        articles = articles.filter((a) =>
          a.ArticleCategories.some((cat) => cat.toLowerCase().includes(catQuery)),
        );
      }

      if (filter.SearchQuery) {
        const query = filter.SearchQuery.toLowerCase().trim();
        articles = articles.filter(
          (a) =>
            a.ArticleTitle.toLowerCase().includes(query) ||
            a.ArticleContent.toLowerCase().includes(query) ||
            a.ArticleCategories.some((c) => c.toLowerCase().includes(query)) ||
            a.ArticleAliases.some((al) => al.toLowerCase().includes(query)),
        );
      }

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: `Found ${articles.length} article(s).`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: articles,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error listing wiki articles.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Lists available wiki categories dynamically extracted from campaign articles.
   */
  public static ListCategories(campaignID: string): ResponseObject<WikiCategoryBase[]> {
    try {
      const articles = this.getArticlesForCampaign(campaignID);
      const catCounts = new Map<string, number>();

      articles.forEach((art) => {
        if (!art.ArticleIsRedirect && art.ArticleCategories) {
          art.ArticleCategories.forEach((cat) => {
            const cleanCat = cat.trim();
            if (cleanCat) {
              catCounts.set(cleanCat, (catCounts.get(cleanCat) || 0) + 1);
            }
          });
        }
      });

      if (catCounts.size === 0) {
        catCounts.set('Categoría:Expedientes', 1);
        catCounts.set('Categoría:Lore', 1);
      }

      const categories: WikiCategoryBase[] = Array.from(catCounts.entries()).map(
        ([name, count], index) => ({
          CategoryID: `cat_${campaignID}_${index}_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
          CategoryName: name,
          ArticleCount: count,
        }),
      );

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: `Found ${categories.length} category/categories.`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: categories,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error listing wiki categories.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Creates or registers a new wiki article in the specified campaign.
   */
  public static CreateArticle(article: WikiArticleBase): ResponseObject<WikiArticleBase> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: null,
        };
      }

      const storageKey = `wiki_custom_articles_${article.CampaignID}`;
      const existing = this.getArticlesForCampaign(article.CampaignID);
      const filtered = existing.filter((a) => a.ArticleSlug !== article.ArticleSlug);
      const updatedList = [article, ...filtered];

      localStorage.setItem(storageKey, JSON.stringify(updatedList));

      const deletedKey = `wiki_deleted_slugs_${article.CampaignID}`;
      const deletedRaw = localStorage.getItem(deletedKey);
      if (deletedRaw) {
        const deletedSlugs: string[] = JSON.parse(deletedRaw);
        if (Array.isArray(deletedSlugs) && deletedSlugs.includes(article.ArticleSlug)) {
          localStorage.setItem(
            deletedKey,
            JSON.stringify(deletedSlugs.filter((s) => s !== article.ArticleSlug)),
          );
        }
      }

      this.syncCampaignToFirebase(article.CampaignID);

      return {
        CodeNumber: 201,
        CodeName: 'Created',
        Message: 'Artículo creado exitosamente.',
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: article,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al crear el artículo.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Persists updated article markdown content into localStorage for client-side editing.
   */
  public static SaveArticleContent(
    campaignID: string,
    articleSlug: string,
    content: string,
  ): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const overrideKey = `wiki_override_${campaignID}_${canonicalSlug}`;
      localStorage.setItem(overrideKey, content);

      // Also sync into custom articles array if present
      const storageKey = `wiki_custom_articles_${campaignID}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const list: WikiArticleBase[] = JSON.parse(stored);
          const target = list.find((a) => a.ArticleSlug === canonicalSlug);
          if (target) {
            target.ArticleContent = content;
            target.LastModified = 'Modificado por el Usuario';
            localStorage.setItem(storageKey, JSON.stringify(list));
          }
        } catch {
          // ignore
        }
      }

      this.syncCampaignToFirebase(campaignID);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Deletes a wiki article from custom articles.
   */
  public static DeleteArticle(campaignID: string, articleSlug: string): ResponseObject<boolean> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);
      const filtered = existing.filter((a) => a.ArticleSlug !== canonicalSlug);

      localStorage.setItem(storageKey, JSON.stringify(filtered));
      localStorage.removeItem(`wiki_override_${campaignID}_${canonicalSlug}`);

      const deletedKey = `wiki_deleted_slugs_${campaignID}`;
      const prevDeleted: string[] = JSON.parse(localStorage.getItem(deletedKey) || '[]');
      localStorage.setItem(
        deletedKey,
        JSON.stringify(Array.from(new Set([...prevDeleted, canonicalSlug]))),
      );
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: 'Artículo eliminado correctamente.',
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: true,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al eliminar el artículo.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: false,
      };
    }
  }

  /**
   * Renames an article's title and persists it in localStorage.
   */
  public static RenameArticle(
    campaignID: string,
    articleSlug: string,
    newTitle: string,
  ): ResponseObject<boolean> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const trimmed = newTitle.trim();
      if (!trimmed) {
        return {
          CodeNumber: 400,
          CodeName: 'BadRequest',
          Message: 'El título no puede estar vacío.',
          ErrorNumber: 400,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);

      let found = false;
      const updatedList = existing.map((art) => {
        if (art.ArticleSlug !== canonicalSlug) return art;
        found = true;
        return {
          ...art,
          ArticleTitle: trimmed,
          LastModified: 'Modificado por el Usuario',
        };
      });

      if (!found) {
        return {
          CodeNumber: 404,
          CodeName: 'NotFound',
          Message: 'Artículo no encontrado.',
          ErrorNumber: 404,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      localStorage.setItem(storageKey, JSON.stringify(updatedList));
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: 'Artículo renombrado correctamente.',
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: true,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al renombrar el artículo.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: false,
      };
    }
  }

  /**
   * Duplicates an article with a unique "(Copia)" title and slug.
   */
  public static DuplicateArticle(
    campaignID: string,
    articleSlug: string,
  ): ResponseObject<WikiArticleBase> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: null,
        };
      }

      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);
      const source = existing.find((a) => a.ArticleSlug === canonicalSlug);

      if (!source) {
        return {
          CodeNumber: 404,
          CodeName: 'NotFound',
          Message: 'Artículo no encontrado.',
          ErrorNumber: 404,
          ServerName: 'local-portal',
          Result: null,
        };
      }

      const existingSlugs = new Set(existing.map((a) => a.ArticleSlug));
      let copyNum = 1;
      let newTitle = `${source.ArticleTitle} (Copia)`;
      let newSlug = `${source.ArticleSlug}-copia`;
      while (existingSlugs.has(newSlug)) {
        copyNum += 1;
        newTitle = `${source.ArticleTitle} (Copia ${copyNum})`;
        newSlug = `${source.ArticleSlug}-copia-${copyNum}`;
      }

      const duplicated: WikiArticleBase = {
        ...source,
        ArticleID: `${source.ArticleID}_copy_${Date.now()}`,
        ArticleSlug: newSlug,
        ArticleTitle: newTitle,
        ArticleAliases: [],
        LastModified: 'Modificado por el Usuario',
      };

      const sourceIdx = existing.findIndex((a) => a.ArticleSlug === canonicalSlug);
      const updatedList = [...existing];
      updatedList.splice(sourceIdx + 1, 0, duplicated);
      localStorage.setItem(storageKey, JSON.stringify(updatedList));
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 201,
        CodeName: 'Created',
        Message: `Artículo duplicado como '${newTitle}'.`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: duplicated,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al duplicar el artículo.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Moves an article from one parent folder/category to another.
   */
  public static MoveArticleToCategory(
    campaignID: string,
    articleSlug: string,
    fromFolder: string,
    toFolder: string,
  ): ResponseObject<boolean> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const cleanFrom = fromFolder.replace(/^Categor[ií]a:\s*/i, '').trim();
      const cleanTo = toFolder.replace(/^Categor[ií]a:\s*/i, '').trim();
      if (!cleanTo || cleanFrom === cleanTo) {
        return {
          CodeNumber: 400,
          CodeName: 'BadRequest',
          Message: 'Carpeta de destino inválida.',
          ErrorNumber: 400,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);

      let found = false;
      const updatedList = existing.map((art) => {
        if (art.ArticleSlug !== canonicalSlug) return art;
        found = true;

        const currentCats = art.ArticleCategories || [];
        const filtered = currentCats.filter(
          (c) => c.replace(/^Categor[ií]a:\s*/i, '').trim() !== cleanFrom,
        );
        const nextCat = cleanTo === 'General' ? null : `Categoría:${cleanTo}`;
        const nextCategories = nextCat
          ? Array.from(new Set([...filtered, nextCat]))
          : filtered;

        return {
          ...art,
          ArticleCategories: nextCategories,
          LastModified: 'Modificado por el Usuario',
        };
      });

      if (!found) {
        return {
          CodeNumber: 404,
          CodeName: 'NotFound',
          Message: 'Artículo no encontrado.',
          ErrorNumber: 404,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      localStorage.setItem(storageKey, JSON.stringify(updatedList));
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: `Artículo movido a '${cleanTo}'.`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: true,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al mover el artículo.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: false,
      };
    }
  }

  /**
   * Renames a folder/category across all articles in a campaign and persists in localStorage.
   */
  public static RenameCategory(
    campaignID: string,
    oldFolderName: string,
    newFolderName: string,
  ): ResponseObject<boolean> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const cleanOld = oldFolderName.replace(/^Categor[ií]a:\s*/i, '').trim();
      const cleanNew = newFolderName.replace(/^Categor[ií]a:\s*/i, '').trim();

      if (!cleanOld || !cleanNew || cleanOld === cleanNew) {
        return {
          CodeNumber: 400,
          CodeName: 'BadRequest',
          Message: 'El nuevo nombre de la carpeta no es válido.',
          ErrorNumber: 400,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);
      let modifiedCount = 0;

      const updatedList = existing.map((art) => {
        if (art.ArticleIsRedirect) return art;

        if ((!art.ArticleCategories || art.ArticleCategories.length === 0) && cleanOld === 'General') {
          modifiedCount += 1;
          return {
            ...art,
            ArticleCategories: [`Categoría:${cleanNew}`],
          };
        }

        let changed = false;
        const nextCategories = (art.ArticleCategories || []).map((cat) => {
          const cleanCat = cat.replace(/^Categor[ií]a:\s*/i, '').trim();
          if (cleanCat === cleanOld) {
            changed = true;
            return /^Categor[ií]a:/i.test(cat) ? `Categoría:${cleanNew}` : cleanNew;
          }
          return cat;
        });

        if (!changed) return art;
        modifiedCount += 1;
        return {
          ...art,
          ArticleCategories: Array.from(new Set(nextCategories)),
        };
      });

      if (modifiedCount > 0) {
        localStorage.setItem(storageKey, JSON.stringify(updatedList));
      }

      // Sync custom folder order if present
      const currentOrder = this.GetFolderOrder(campaignID);
      if (currentOrder.length > 0) {
        const nextOrder = currentOrder.map((f) => (f === cleanOld ? cleanNew : f));
        this.SaveFolderOrder(campaignID, Array.from(new Set(nextOrder)));
      }
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: `Carpeta renombrada en ${modifiedCount} artículo(s).`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: true,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al renombrar la carpeta.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: false,
      };
    }
  }

  /**
   * Deletes a folder/category: removes the category from multi-category articles
   * and deletes articles that only belonged to that folder (persisted in localStorage).
   */
  public static DeleteCategory(
    campaignID: string,
    folderName: string,
  ): ResponseObject<boolean> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const cleanTarget = folderName.replace(/^Categor[ií]a:\s*/i, '').trim();
      if (!cleanTarget) {
        return {
          CodeNumber: 400,
          CodeName: 'BadRequest',
          Message: 'Nombre de carpeta inválido.',
          ErrorNumber: 400,
          ServerName: 'local-portal',
          Result: false,
        };
      }

      const storageKey = `wiki_custom_articles_${campaignID}`;
      const existing = this.getArticlesForCampaign(campaignID);

      const updatedList: WikiArticleBase[] = [];
      for (const art of existing) {
        if (art.ArticleIsRedirect) {
          updatedList.push(art);
          continue;
        }

        const cats = art.ArticleCategories || [];
        if (cats.length === 0) {
          if (cleanTarget === 'General') {
            continue;
          }
          updatedList.push(art);
          continue;
        }

        const remainingCats = cats.filter(
          (cat) => cat.replace(/^Categor[ií]a:\s*/i, '').trim() !== cleanTarget,
        );

        if (remainingCats.length === 0) {
          // Article belonged solely to the deleted folder
          continue;
        }

        updatedList.push({
          ...art,
          ArticleCategories: remainingCats,
        });
      }

      // Note: getArticlesForCampaign merges base seeds with customList by slug,
      // so we store a hidden deleted-slugs list or mark them?
      // Wait: getArticlesForCampaign only merges, it doesn't hide base seeds unless we track deleted slugs!
      const deletedKey = `wiki_deleted_slugs_${campaignID}`;
      const prevDeleted: string[] = JSON.parse(localStorage.getItem(deletedKey) || '[]');
      const keptSlugs = new Set(updatedList.map((a) => a.ArticleSlug));
      const newlyDeleted = existing
        .filter((a) => !keptSlugs.has(a.ArticleSlug))
        .map((a) => a.ArticleSlug);
      const mergedDeleted = Array.from(new Set([...prevDeleted, ...newlyDeleted]));

      localStorage.setItem(deletedKey, JSON.stringify(mergedDeleted));
      localStorage.setItem(storageKey, JSON.stringify(updatedList));

      // Also remove from custom folder order if present
      const currentOrder = this.GetFolderOrder(campaignID);
      if (currentOrder.length > 0) {
        this.SaveFolderOrder(
          campaignID,
          currentOrder.filter((f) => f !== cleanTarget),
        );
      }
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 200,
        CodeName: 'OK',
        Message: `Carpeta '${cleanTarget}' eliminada correctamente.`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: true,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al eliminar la carpeta.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: false,
      };
    }
  }

  /**
   * Duplicates a folder/category and its articles under a unique "(Copia)" name.
   */
  public static DuplicateCategory(
    campaignID: string,
    folderName: string,
  ): ResponseObject<string> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return {
          CodeNumber: 500,
          CodeName: 'InternalServerError',
          Message: 'LocalStorage no disponible.',
          ErrorNumber: 500,
          ServerName: 'local-portal',
          Result: null,
        };
      }

      const cleanSource = folderName.replace(/^Categor[ií]a:\s*/i, '').trim();
      const existing = this.getArticlesForCampaign(campaignID);

      // Find unique copy folder name
      const existingFolderNames = new Set<string>();
      existing.forEach((art) => {
        if (art.ArticleIsRedirect) return;
        const cats =
          Array.isArray(art.ArticleCategories) && art.ArticleCategories.length > 0
            ? art.ArticleCategories
            : ['General'];
        cats.forEach((c) => existingFolderNames.add(c.replace(/^Categor[ií]a:\s*/i, '').trim()));
      });

      let newFolderName = `${cleanSource} (Copia)`;
      let counter = 2;
      while (existingFolderNames.has(newFolderName)) {
        newFolderName = `${cleanSource} (Copia ${counter})`;
        counter += 1;
      }

      const copySlugSuffix = newFolderName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const sourceArticles = existing.filter((art) => {
        if (art.ArticleIsRedirect) return false;
        const cats =
          Array.isArray(art.ArticleCategories) && art.ArticleCategories.length > 0
            ? art.ArticleCategories
            : ['General'];
        return cats.some((c) => c.replace(/^Categor[ií]a:\s*/i, '').trim() === cleanSource);
      });

      const clonedArticles: WikiArticleBase[] = sourceArticles.map((art, idx) => ({
        ...art,
        ArticleID: `${art.ArticleID}_copy_${Date.now()}_${idx}`,
        ArticleSlug: `${art.ArticleSlug}-${copySlugSuffix}`,
        ArticleCategories: [`Categoría:${newFolderName}`],
        ArticleAliases: [],
      }));

      const storageKey = `wiki_custom_articles_${campaignID}`;
      const updatedList = [...existing, ...clonedArticles];
      localStorage.setItem(storageKey, JSON.stringify(updatedList));

      // Insert right after source folder in custom order if an order exists
      const currentOrder = this.GetFolderOrder(campaignID);
      if (currentOrder.length > 0) {
        const idx = currentOrder.indexOf(cleanSource);
        const nextOrder = [...currentOrder];
        if (idx !== -1) {
          nextOrder.splice(idx + 1, 0, newFolderName);
        } else {
          nextOrder.push(newFolderName);
        }
        this.SaveFolderOrder(campaignID, nextOrder);
      }
      this.syncCampaignToFirebase(campaignID);

      return {
        CodeNumber: 201,
        CodeName: 'Created',
        Message: `Carpeta duplicada como '${newFolderName}'.`,
        ErrorNumber: null,
        ServerName: 'local-portal',
        Result: newFolderName,
      };
    } catch {
      return {
        CodeNumber: 500,
        CodeName: 'InternalServerError',
        Message: 'Error al duplicar la carpeta.',
        ErrorNumber: 500,
        ServerName: 'local-portal',
        Result: null,
      };
    }
  }

  /**
   * Retrieves the persisted folder display order from localStorage.
   */
  public static GetFolderOrder(campaignID: string): string[] {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return [];
      const raw = localStorage.getItem(`wiki_folder_order_${campaignID}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Persists the folder display order in localStorage.
   */
  public static SaveFolderOrder(campaignID: string, order: string[]): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      localStorage.setItem(`wiki_folder_order_${campaignID}`, JSON.stringify(order));
      this.syncCampaignToFirebase(campaignID);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clears custom local overrides for an article and restores the original seed content.
   */
  public static ResetArticleContent(campaignID: string, articleSlug: string): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const canonicalSlug = this.ResolveAlias(campaignID, articleSlug);
      const overrideKey = `wiki_override_${campaignID}_${canonicalSlug}`;
      localStorage.removeItem(overrideKey);
      this.syncCampaignToFirebase(campaignID);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Retrieves the persisted wiki visual theme (preset + colors) for a campaign.
   */
  public static GetTheme(campaignID: string): WikiThemeConfig {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return { preset: 'tech' };
      }
      const raw = localStorage.getItem(`wiki_theme_${campaignID}`);
      if (!raw) return { preset: 'tech' };
      const parsed = JSON.parse(raw) as Partial<WikiThemeConfig>;
      const preset: WikiThemePreset =
        parsed.preset === 'medieval' || parsed.preset === 'prehistoric' ? parsed.preset : 'tech';
      return {
        preset,
        accentColor: typeof parsed.accentColor === 'string' ? parsed.accentColor : null,
        buttonColor: typeof parsed.buttonColor === 'string' ? parsed.buttonColor : null,
      };
    } catch {
      return { preset: 'tech' };
    }
  }

  /**
   * Persists the wiki visual theme for a campaign and syncs to Firebase.
   */
  public static SaveTheme(campaignID: string, theme: WikiThemeConfig): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const sanitized: WikiThemeConfig = {
        preset:
          theme.preset === 'medieval' || theme.preset === 'prehistoric' ? theme.preset : 'tech',
        accentColor: theme.accentColor?.trim() || null,
        buttonColor: theme.buttonColor?.trim() || null,
      };
      localStorage.setItem(`wiki_theme_${campaignID}`, JSON.stringify(sanitized));
      this.syncCampaignToFirebase(campaignID);
      return true;
    } catch {
      return false;
    }
  }
}
