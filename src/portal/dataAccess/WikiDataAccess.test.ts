import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const setMock = vi.fn((_targetRef: unknown, _data: unknown) => Promise.resolve());
const refMock = vi.fn((_db: unknown, path: string) => ({ path }));
const onValueMock = vi.fn((_targetRef: unknown, _cb: unknown, _errCb: unknown) => () => {});

vi.mock('firebase/database', () => ({
  ref: (dbArg: unknown, path: string) => refMock(dbArg, path),
  set: (targetRef: unknown, data: unknown) => setMock(targetRef, data),
  onValue: (targetRef: unknown, cb: unknown, errCb: unknown) => onValueMock(targetRef, cb, errCb),
}));

vi.mock('../firebase', () => ({
  db: { __mockDb: true },
}));

import { WikiDataAccess } from './WikiDataAccess';
import { WikiArticleBase } from '../models/Wiki/WikiModels';

function createMemoryStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
}

describe('WikiDataAccess debug-mode persistence & Firebase sync', () => {
  beforeEach(() => {
    const storage = createMemoryStorage();
    (globalThis as unknown as { window: { localStorage: Storage }; localStorage: Storage }).window = {
      localStorage: storage,
    };
    (globalThis as unknown as { localStorage: Storage }).localStorage = storage;
    setMock.mockClear();
    refMock.mockClear();
    onValueMock.mockClear();
  });

  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { localStorage?: unknown }).localStorage;
  });

  it('crea, edita contenido y restaura un artículo sincronizando con Firebase', () => {
    const newArt: WikiArticleBase = {
      ArticleID: 'art_test_1',
      CampaignID: 'bttf',
      ArticleSlug: 'articulo-prueba-debug',
      ArticleTitle: 'Artículo de Prueba',
      ArticleSubtitle: null,
      ArticleCategories: ['Categoría:Lore'],
      ArticleContent: 'Contenido inicial',
      ArticleInfobox: null,
      ArticleAliases: [],
      ArticleRelatedSlugs: [],
      ArticleIsRedirect: false,
      ArticleRedirectTarget: null,
      LastModified: '2026-12-06',
    };

    const createRes = WikiDataAccess.CreateArticle(newArt);
    expect(createRes.CodeNumber).toBe(201);
    expect(refMock).toHaveBeenCalledWith(expect.anything(), 'wiki/bttf');
    expect(setMock).toHaveBeenCalled();

    const saved = WikiDataAccess.SaveArticleContent('bttf', 'articulo-prueba-debug', 'Contenido editado');
    expect(saved).toBe(true);

    const foundAfterEdit = WikiDataAccess.Find({
      CampaignID: 'bttf',
      ArticleSlug: 'articulo-prueba-debug',
    });
    expect(foundAfterEdit.Result?.ArticleContent).toBe('Contenido editado');

    const resetOk = WikiDataAccess.ResetArticleContent('bttf', 'articulo-prueba-debug');
    expect(resetOk).toBe(true);
  });

  it('renombra, duplica, mueve de carpeta y elimina un artículo (incluyendo artículos seed)', () => {
    // 1. Renombrar artículo seed
    const renameRes = WikiDataAccess.RenameArticle(
      'bttf',
      '2024-03-30-la-genio-aurora',
      '2024-03-30 — Aurora Renombrada',
    );
    expect(renameRes.CodeNumber).toBe(200);
    const foundRenamed = WikiDataAccess.Find({
      CampaignID: 'bttf',
      ArticleSlug: '2024-03-30-la-genio-aurora',
    });
    expect(foundRenamed.Result?.ArticleTitle).toBe('2024-03-30 — Aurora Renombrada');

    // 2. Duplicar artículo
    const dupRes = WikiDataAccess.DuplicateArticle('bttf', '2024-03-30-la-genio-aurora');
    expect(dupRes.CodeNumber).toBe(201);
    expect(dupRes.Result?.ArticleSlug).toBe('2024-03-30-la-genio-aurora-copia');
    expect(dupRes.Result?.ArticleTitle).toBe('2024-03-30 — Aurora Renombrada (Copia)');

    // 3. Mover artículo a otra carpeta padre
    const moveRes = WikiDataAccess.MoveArticleToCategory(
      'bttf',
      '2024-03-30-la-genio-aurora-copia',
      'Historial de Sesiones',
      'Lore',
    );
    expect(moveRes.CodeNumber).toBe(200);
    const foundMoved = WikiDataAccess.Find({
      CampaignID: 'bttf',
      ArticleSlug: '2024-03-30-la-genio-aurora-copia',
    });
    expect(foundMoved.Result?.ArticleCategories).toContain('Categoría:Lore');
    expect(foundMoved.Result?.ArticleCategories).not.toContain('Categoría:Historial de Sesiones');

    // 4. Eliminar artículo y verificar que no reaparece
    const delRes = WikiDataAccess.DeleteArticle('bttf', '2024-03-30-la-genio-aurora');
    expect(delRes.CodeNumber).toBe(200);
    const foundDeleted = WikiDataAccess.Find({
      CampaignID: 'bttf',
      ArticleSlug: '2024-03-30-la-genio-aurora',
    });
    expect(foundDeleted.CodeNumber).toBe(404);
  });

  it('renombra, duplica, reordena y elimina carpetas sincronizando con Firebase sin undefined', () => {
    // Guardar orden personalizado
    const savedOrder = WikiDataAccess.SaveFolderOrder('bttf', ['Historial de Sesiones', 'Lore']);
    expect(savedOrder).toBe(true);
    expect(WikiDataAccess.GetFolderOrder('bttf')).toEqual(['Historial de Sesiones', 'Lore']);

    // Renombrar carpeta
    const renameCatRes = WikiDataAccess.RenameCategory('bttf', 'Historial de Sesiones', 'Crónicas');
    expect(renameCatRes.CodeNumber).toBe(200);
    expect(WikiDataAccess.GetFolderOrder('bttf')).toEqual(['Crónicas', 'Lore']);

    // Duplicar carpeta
    const dupCatRes = WikiDataAccess.DuplicateCategory('bttf', 'Crónicas');
    expect(dupCatRes.CodeNumber).toBe(201);
    expect(dupCatRes.Result).toBe('Crónicas (Copia)');

    // Eliminar carpeta duplicada
    const delCatRes = WikiDataAccess.DeleteCategory('bttf', 'Crónicas (Copia)');
    expect(delCatRes.CodeNumber).toBe(200);

    // Verificar que ningún payload enviado a Firebase contiene undefined
    for (const call of setMock.mock.calls) {
      const serialized = JSON.stringify(call[1]);
      expect(serialized).not.toContain('undefined');
    }
  });

  it('no mezcla artículos de Proyecto Golden-21 cuando una campaña fue renombrada (ej. Bloomburrow)', () => {
    localStorage.setItem(
      'mom_campaign_overrides',
      JSON.stringify({
        'golden-21': {
          CampaignTitle: 'Bloomburrow',
          CampaignBorderColor: '#22c55e',
          CampaignButtonColor: '#16a34a',
        },
      }),
    );

    const articles = WikiDataAccess.getArticlesForCampaign('golden-21');
    expect(articles.some((a) => a.ArticleTitle.includes('Proyecto Golden-21'))).toBe(false);
    expect(articles.some((a) => a.ArticleTitle === 'Bloomburrow')).toBe(true);
    const bloomburrow = articles.find((a) => a.ArticleTitle === 'Bloomburrow');
    expect(bloomburrow?.ArticleCategories).toEqual(['Categoría:Lore']);

    const saved = WikiDataAccess.SaveTheme('golden-21', {
      preset: 'medieval',
      accentColor: '#c98a2c',
      buttonColor: '#9a3412',
    });
    expect(saved).toBe(true);
    expect(WikiDataAccess.GetTheme('golden-21')).toEqual({
      preset: 'medieval',
      accentColor: '#c98a2c',
      buttonColor: '#9a3412',
    });
  });
});
