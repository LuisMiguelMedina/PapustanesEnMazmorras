import { FC, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { CampaignBase } from '../../models/Campaigns/CampaignModels';
import { WikiArticleBase, WikiCategoryBase } from '../../models/Wiki/WikiModels';
import './WikiSidebar.scss';

export interface WikiSidebarProps {
  campaign: CampaignBase | null;
  categories: WikiCategoryBase[];
  articles: WikiArticleBase[];
  activeSlug?: string | null;
  selectedCategory: string | null;
  searchQuery: string;
  searchResults: WikiArticleBase[];
  onSearchChange: (q: string) => void;
  onSelectCategory: (cat: string | null) => void;
  onNewArticle?: () => void;
  isDebug?: boolean;
  folderOrder?: string[];
  onRenameFolder?: (oldName: string, newName: string) => void;
  onDeleteFolder?: (folderName: string) => void;
  onDuplicateFolder?: (folderName: string) => void;
  onReorderFolders?: (newOrder: string[]) => void;
  onRenameArticle?: (articleSlug: string, newTitle: string) => void;
  onDeleteArticle?: (articleSlug: string) => void;
  onDuplicateArticle?: (articleSlug: string) => void;
  onMoveArticleToFolder?: (articleSlug: string, fromFolder: string, toFolder: string) => void;
}

type ContextMenuState =
  | { kind: 'folder'; folderName: string; x: number; y: number }
  | { kind: 'article'; article: WikiArticleBase; folderName: string; x: number; y: number };

export const WikiSidebar: FC<WikiSidebarProps> = ({
  campaign,
  articles,
  activeSlug,
  searchQuery,
  searchResults,
  onSearchChange,
  onNewArticle,
  isDebug = false,
  folderOrder = [],
  onRenameFolder,
  onDeleteFolder,
  onDuplicateFolder,
  onReorderFolders,
  onRenameArticle,
  onDeleteArticle,
  onDuplicateArticle,
  onMoveArticleToFolder,
}) => {
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);

  // Group articles by clean category name (folders) and apply custom order if set
  const folders = useMemo(() => {
    const map = new Map<string, WikiArticleBase[]>();

    articles.forEach((art) => {
      if (art.ArticleIsRedirect) return;
      const cats = art.ArticleCategories.length > 0 ? art.ArticleCategories : ['General'];
      cats.forEach((cat) => {
        const cleanCat = cat.replace(/^Categor[ií]a:\s*/i, '').trim() || 'General';
        if (!map.has(cleanCat)) {
          map.set(cleanCat, []);
        }
        map.get(cleanCat)!.push(art);
      });
    });

    const entries = Array.from(map.entries());
    if (folderOrder.length === 0) {
      return entries.sort((a, b) => a[0].localeCompare(b[0]));
    }

    const orderIndex = new Map<string, number>();
    folderOrder.forEach((name, idx) => orderIndex.set(name, idx));

    return entries.sort((a, b) => {
      const idxA = orderIndex.get(a[0]);
      const idxB = orderIndex.get(b[0]);
      if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
      if (idxA !== undefined) return -1;
      if (idxB !== undefined) return 1;
      return a[0].localeCompare(b[0]);
    });
  }, [articles, folderOrder]);

  // All folders closed by default, showing only parent folders
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [editingFolder, setEditingFolder] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>('');
  const [editingArticleKey, setEditingArticleKey] = useState<string | null>(null);
  const [articleRenameValue, setArticleRenameValue] = useState<string>('');
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [draggedFolder, setDraggedFolder] = useState<string | null>(null);
  const [draggedArticle, setDraggedArticle] = useState<{ slug: string; fromFolder: string } | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);

  useEffect(() => {
    if (!contextMenu) return;
    const closeMenu = () => setContextMenu(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    window.addEventListener('click', closeMenu);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('click', closeMenu);
      window.removeEventListener('keydown', handleKey);
    };
  }, [contextMenu]);

  const toggleFolder = (folderName: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderName]: !prev[folderName],
    }));
  };

  const startRename = (folderName: string) => {
    setEditingFolder(folderName);
    setRenameValue(folderName);
    setContextMenu(null);
  };

  const cancelRename = () => {
    setEditingFolder(null);
    setRenameValue('');
  };

  const commitRename = (oldName: string) => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== oldName && onRenameFolder) {
      onRenameFolder(oldName, trimmed);
      setOpenFolders((prev) => {
        if (!prev[oldName]) return prev;
        const next = { ...prev, [trimmed]: true };
        delete next[oldName];
        return next;
      });
    }
    setEditingFolder(null);
    setRenameValue('');
  };

  const startArticleRename = (folderName: string, article: WikiArticleBase) => {
    setEditingArticleKey(`${folderName}::${article.ArticleSlug}`);
    setArticleRenameValue(article.ArticleTitle);
    setContextMenu(null);
  };

  const cancelArticleRename = () => {
    setEditingArticleKey(null);
    setArticleRenameValue('');
  };

  const commitArticleRename = (article: WikiArticleBase) => {
    const trimmed = articleRenameValue.trim();
    if (trimmed && trimmed !== article.ArticleTitle && onRenameArticle) {
      onRenameArticle(article.ArticleSlug, trimmed);
    }
    setEditingArticleKey(null);
    setArticleRenameValue('');
  };

  const handleFolderDrop = (targetFolder: string) => {
    if (draggedArticle) {
      if (draggedArticle.fromFolder !== targetFolder && onMoveArticleToFolder) {
        onMoveArticleToFolder(draggedArticle.slug, draggedArticle.fromFolder, targetFolder);
        setOpenFolders((prev) => ({ ...prev, [targetFolder]: true }));
      }
      setDraggedArticle(null);
      setDragOverFolder(null);
      return;
    }

    if (!draggedFolder || draggedFolder === targetFolder || !onReorderFolders) {
      setDraggedFolder(null);
      setDragOverFolder(null);
      return;
    }

    const currentNames = folders.map(([name]) => name);
    const fromIdx = currentNames.indexOf(draggedFolder);
    const toIdx = currentNames.indexOf(targetFolder);
    if (fromIdx === -1 || toIdx === -1) return;

    const nextOrder = [...currentNames];
    const [moved] = nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, moved);

    onReorderFolders(nextOrder);
    setDraggedFolder(null);
    setDragOverFolder(null);
  };

  const debugSuffix = isDebug ? '?debug=1' : '';

  return (
    <aside className="wiki-sidebar" aria-label="Navegación de la Wiki">
      <div className="sidebar-header">
        <Link to="/campaigns" className="back-link">
          <i className="fas fa-arrow-left" />
          <span>Volver al Centro de Campañas</span>
        </Link>

        <div className="campaign-brand">
          <div className="brand-icon">
            <i className="fas fa-atom" />
          </div>
          <div className="brand-text">
            <h4>{campaign?.CampaignTitle || 'Multiverse Lore'}</h4>
            <span>{campaign?.CampaignSystem || 'Base de Datos de Lore'}</span>
          </div>
        </div>

        <Link
          to={`/wiki/${campaign?.CampaignID || 'bttf'}${debugSuffix}`}
          className={`sidebar-home-btn ${!activeSlug || activeSlug === 'home' ? 'active' : ''}`}
          title="Ir a la página principal de la Wiki para buscar palabras clave o explorar categorías"
        >
          <i className="fas fa-landmark me-2" />
          <span>Portal Principal / Home Wiki</span>
        </Link>

        {onNewArticle && (
          <button
            type="button"
            className="sidebar-new-article-btn"
            onClick={onNewArticle}
            title="Redactar un nuevo artículo o documento para esta Wiki"
          >
            <i className="fas fa-file-circle-plus me-2" />
            <span>+ Nuevo Artículo</span>
          </button>
        )}
      </div>

      <div className="sidebar-search-box">
        <div className="search-input-wrapper">
          <i className="fas fa-search" />
          <input
            type="text"
            placeholder="Buscar en el archivo de Lore…"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSearchDropdown(e.target.value.trim().length >= 2);
            }}
            onFocus={() => {
              if (searchQuery.trim().length >= 2) setShowSearchDropdown(true);
            }}
          />
        </div>

        {showSearchDropdown && searchResults.length > 0 && (
          <div className="search-dropdown">
            {searchResults.map((item) => (
              <Link
                key={item.ArticleID}
                to={`/wiki/${item.CampaignID}/${item.ArticleSlug}${debugSuffix}`}
                className="dropdown-item"
                onClick={() => {
                  setShowSearchDropdown(false);
                  onSearchChange('');
                }}
              >
                <span className="item-title">{item.ArticleTitle}</span>
                <span className="item-category">
                  {item.ArticleCategories.join(', ') || 'General'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-scroll-area">
        <div className="nav-section-title">
          Archivos &amp; Carpetas
          {isDebug && <span className="debug-hint-badge">DEBUG</span>}
        </div>
        <ul className="folder-tree-list">
          {folders.map(([folderName, folderArticles]) => {
            const isOpen = !!openFolders[folderName];
            const isEditing = editingFolder === folderName;
            const isDragging = draggedFolder === folderName;
            const isDragOverFolder = dragOverFolder === folderName && draggedFolder !== folderName && !draggedArticle;
            const isDragOverArticle =
              dragOverFolder === folderName && !!draggedArticle && draggedArticle.fromFolder !== folderName;
            return (
              <li
                key={folderName}
                className={`folder-tree-item ${isOpen ? 'open' : ''} ${isDragging ? 'dragging' : ''} ${isDragOverFolder ? 'drag-over' : ''} ${isDragOverArticle ? 'drag-over-article' : ''}`}
                draggable={isDebug && !isEditing && !editingArticleKey}
                onDragStart={(e) => {
                  if (!isDebug || isEditing || editingArticleKey) return;
                  setDraggedFolder(folderName);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (!isDebug || (!draggedFolder && !draggedArticle)) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverFolder !== folderName) {
                    setDragOverFolder(folderName);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverFolder === folderName) {
                    setDragOverFolder(null);
                  }
                }}
                onDrop={(e) => {
                  if (!isDebug) return;
                  e.preventDefault();
                  e.stopPropagation();
                  handleFolderDrop(folderName);
                }}
                onDragEnd={() => {
                  setDraggedFolder(null);
                  setDraggedArticle(null);
                  setDragOverFolder(null);
                }}
              >
                {isEditing ? (
                  <div className="folder-rename-row">
                    <i className="fas fa-folder-open folder-icon" />
                    <input
                      type="text"
                      className="folder-rename-input"
                      value={renameValue}
                      autoFocus
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(folderName);
                        if (e.key === 'Escape') cancelRename();
                      }}
                      aria-label={`Renombrar carpeta ${folderName}`}
                    />
                    <button
                      type="button"
                      className="folder-rename-action save"
                      onClick={() => commitRename(folderName)}
                      title="Guardar nombre"
                    >
                      <i className="fas fa-check" />
                    </button>
                    <button
                      type="button"
                      className="folder-rename-action cancel"
                      onClick={cancelRename}
                      title="Cancelar"
                    >
                      <i className="fas fa-times" />
                    </button>
                  </div>
                ) : (
                  <div
                    className="folder-row-wrapper"
                    onContextMenu={(e) => {
                      if (!isDebug) return;
                      e.preventDefault();
                      e.stopPropagation();
                      setContextMenu({
                        kind: 'folder',
                        folderName,
                        x: Math.min(e.clientX, window.innerWidth - 210),
                        y: Math.min(e.clientY, window.innerHeight - 160),
                      });
                    }}
                  >
                    <button
                      type="button"
                      className="folder-toggle-btn"
                      onClick={() => toggleFolder(folderName)}
                      aria-expanded={isOpen}
                      title={
                        isDebug
                          ? 'Clic para abrir/cerrar · Clic derecho para opciones · Arrastrar para reordenar'
                          : undefined
                      }
                    >
                      {isDebug && <i className="fas fa-grip-vertical folder-drag-handle" />}
                      <i className={`fas ${isOpen ? 'fa-chevron-down' : 'fa-chevron-right'} folder-chevron`} />
                      <i className={`fas ${isOpen ? 'fa-folder-open' : 'fa-folder'} folder-icon`} />
                      <span className="folder-name">{folderName}</span>
                      <span className="folder-count">{folderArticles.length}</span>
                    </button>
                  </div>
                )}

                {isOpen && (
                  <ul className="article-nav-list folder-children">
                    {folderArticles.map((art) => {
                      const isActive = activeSlug === art.ArticleSlug;
                      const artKey = `${folderName}::${art.ArticleSlug}`;
                      const isEditingArticle = editingArticleKey === artKey;
                      const isDraggingThisArticle =
                        draggedArticle?.slug === art.ArticleSlug &&
                        draggedArticle?.fromFolder === folderName;

                      return (
                        <li
                          key={art.ArticleID}
                          className={isDraggingThisArticle ? 'dragging-article' : ''}
                          draggable={isDebug && !isEditingArticle}
                          onDragStart={(e) => {
                            if (!isDebug || isEditingArticle) return;
                            e.stopPropagation();
                            setDraggedFolder(null);
                            setDraggedArticle({ slug: art.ArticleSlug, fromFolder: folderName });
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={(e) => {
                            e.stopPropagation();
                            setDraggedArticle(null);
                            setDragOverFolder(null);
                          }}
                          onContextMenu={(e) => {
                            if (!isDebug || isEditingArticle) return;
                            e.preventDefault();
                            e.stopPropagation();
                            setContextMenu({
                              kind: 'article',
                              article: art,
                              folderName,
                              x: Math.min(e.clientX, window.innerWidth - 210),
                              y: Math.min(e.clientY, window.innerHeight - 160),
                            });
                          }}
                        >
                          {isEditingArticle ? (
                            <div className="folder-rename-row article-rename-row">
                              <i className="far fa-file-lines folder-icon" />
                              <input
                                type="text"
                                className="folder-rename-input"
                                value={articleRenameValue}
                                autoFocus
                                onChange={(e) => setArticleRenameValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitArticleRename(art);
                                  if (e.key === 'Escape') cancelArticleRename();
                                }}
                                aria-label={`Renombrar artículo ${art.ArticleTitle}`}
                              />
                              <button
                                type="button"
                                className="folder-rename-action save"
                                onClick={() => commitArticleRename(art)}
                                title="Guardar título"
                              >
                                <i className="fas fa-check" />
                              </button>
                              <button
                                type="button"
                                className="folder-rename-action cancel"
                                onClick={cancelArticleRename}
                                title="Cancelar"
                              >
                                <i className="fas fa-times" />
                              </button>
                            </div>
                          ) : (
                            <Link
                              to={`/wiki/${art.CampaignID}/${art.ArticleSlug}${debugSuffix}`}
                              className={isActive ? 'active' : ''}
                              title={
                                isDebug
                                  ? 'Clic derecho para opciones · Arrastrar a otra carpeta para mover'
                                  : undefined
                              }
                            >
                              {isDebug && <i className="fas fa-grip-vertical article-drag-handle" />}
                              <i className={isActive ? 'fas fa-chevron-right' : 'far fa-file-lines'} />
                              <span>{art.ArticleTitle}</span>
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {isDebug &&
        contextMenu &&
        createPortal(
          <div
            className="folder-context-menu"
            style={{ top: contextMenu.y, left: contextMenu.x }}
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            {contextMenu.kind === 'folder' ? (
              <>
                <div className="context-menu-header">
                  <i className="fas fa-folder me-2" />
                  <span>{contextMenu.folderName}</span>
                </div>
                {onRenameFolder && (
                  <button
                    type="button"
                    className="context-menu-item"
                    onClick={() => startRename(contextMenu.folderName)}
                  >
                    <i className="fas fa-pen" />
                    <span>Cambiar nombre</span>
                  </button>
                )}
                {onDuplicateFolder && (
                  <button
                    type="button"
                    className="context-menu-item"
                    onClick={() => {
                      onDuplicateFolder(contextMenu.folderName);
                      setContextMenu(null);
                    }}
                  >
                    <i className="fas fa-copy" />
                    <span>Duplicar carpeta</span>
                  </button>
                )}
                {onDeleteFolder && (
                  <button
                    type="button"
                    className="context-menu-item danger"
                    onClick={() => {
                      const target = contextMenu.folderName;
                      setContextMenu(null);
                      if (window.confirm(`¿Eliminar la carpeta "${target}"?`)) {
                        onDeleteFolder(target);
                      }
                    }}
                  >
                    <i className="fas fa-trash" />
                    <span>Eliminar carpeta</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="context-menu-header">
                  <i className="far fa-file-lines me-2" />
                  <span>{contextMenu.article.ArticleTitle}</span>
                </div>
                {onRenameArticle && (
                  <button
                    type="button"
                    className="context-menu-item"
                    onClick={() => startArticleRename(contextMenu.folderName, contextMenu.article)}
                  >
                    <i className="fas fa-pen" />
                    <span>Cambiar nombre</span>
                  </button>
                )}
                {onDuplicateArticle && (
                  <button
                    type="button"
                    className="context-menu-item"
                    onClick={() => {
                      onDuplicateArticle(contextMenu.article.ArticleSlug);
                      setContextMenu(null);
                    }}
                  >
                    <i className="fas fa-copy" />
                    <span>Duplicar artículo</span>
                  </button>
                )}
                {onDeleteArticle && (
                  <button
                    type="button"
                    className="context-menu-item danger"
                    onClick={() => {
                      const art = contextMenu.article;
                      setContextMenu(null);
                      if (window.confirm(`¿Eliminar el artículo "${art.ArticleTitle}"?`)) {
                        onDeleteArticle(art.ArticleSlug);
                      }
                    }}
                  >
                    <i className="fas fa-trash" />
                    <span>Eliminar artículo</span>
                  </button>
                )}
              </>
            )}
          </div>,
          document.body,
        )}
    </aside>
  );
};
