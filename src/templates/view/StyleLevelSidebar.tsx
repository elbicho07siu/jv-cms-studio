import type {
  AestheticTemplate,
  ArticleTypeKey,
  CanvasBlockType,
  HierarchyLayer,
  ResolvedArticleAesthetic,
  ResolvedBlockAesthetic,
} from '@templates/model/templates.model';
import {
  ARTICLE_TYPE_DEFINITIONS,
  BLOG_AESTHETIC_PRESETS,
  BLOG_PROFILES,
  CANVAS_BLOCK_DEFINITIONS,
} from '@templates/service/templates.service';

interface StyleLevelSidebarProps {
  template: AestheticTemplate;
  activeLayer: HierarchyLayer;
  selectedArticleType: ArticleTypeKey;
  selectedBlockType: CanvasBlockType;
  resolvedArticle: ResolvedArticleAesthetic;
  resolvedBlocksMap: Record<CanvasBlockType, ResolvedBlockAesthetic>;
  onSelectLayer: (layer: HierarchyLayer) => void;
  onSelectArticleType: (type: ArticleTypeKey) => void;
  onSelectBlockType: (type: CanvasBlockType) => void;
}

export function StyleLevelSidebar({
  template,
  activeLayer,
  selectedArticleType,
  selectedBlockType,
  resolvedArticle,
  resolvedBlocksMap,
  onSelectLayer,
  onSelectArticleType,
  onSelectBlockType,
}: StyleLevelSidebarProps) {
  const presetLabel = BLOG_AESTHETIC_PRESETS[template.blogLayer.preset].label;
  const targetBlog = BLOG_PROFILES.find((b) => b.id === template.targetBlogId);
  const totalBlockOverrides = Object.values(resolvedBlocksMap).reduce(
    (sum, item) => sum + item.blockOverrideCount,
    0,
  );

  return (
    <aside className="tpl-level-sidebar" aria-label="Selectores de nivel de estilo">
      <div className="tpl-level-sidebar-head">
        <div>
          <h2 className="tpl-panel-title">Niveles de Estilo</h2>
          <p className="tpl-panel-sub">Selecciona la capa que quieres editar</p>
        </div>
      </div>

      <div className="tpl-level-sidebar-scroll tpl-level-select-list">
        <div className="tpl-level-select-group">
          <label className="tpl-select-label" htmlFor="tpl-layer-select">
            Nivel
          </label>
          <select
            id="tpl-layer-select"
            className="control-select"
            value={activeLayer}
            onChange={(e) => onSelectLayer(e.target.value as HierarchyLayer)}
          >
            <option value="blog">1 · Estética del Blog</option>
            <option value="article-type">
              2 · Tipo de Artículo ({resolvedArticle.articleOverrideCount})
            </option>
            <option value="block">3 · Canvas Blocks ({totalBlockOverrides})</option>
          </select>
        </div>

        <div className="tpl-level-select-group">
          <label className="tpl-select-label" htmlFor="tpl-article-type-select">
            Tipo de artículo
          </label>
          <select
            id="tpl-article-type-select"
            className="control-select"
            value={selectedArticleType}
            onChange={(e) => onSelectArticleType(e.target.value as ArticleTypeKey)}
          >
            {ARTICLE_TYPE_DEFINITIONS.map((def) => {
              const overrideCount = Object.values(template.articleTypeLayers[def.key] || {}).filter(
                (value) => value !== undefined,
              ).length;
              return (
                <option key={def.key} value={def.key}>
                  {def.label}
                  {overrideCount > 0 ? ` · ${overrideCount} ajustes` : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div className="tpl-level-select-group">
          <label className="tpl-select-label" htmlFor="tpl-block-type-select">
            Bloque del lienzo
          </label>
          <select
            id="tpl-block-type-select"
            className="control-select"
            value={selectedBlockType}
            onChange={(e) => onSelectBlockType(e.target.value as CanvasBlockType)}
          >
            {CANVAS_BLOCK_DEFINITIONS.map((def) => {
              const overrideCount = resolvedBlocksMap[def.type]?.blockOverrideCount ?? 0;
              return (
                <option key={def.type} value={def.type}>
                  {def.label}
                  {overrideCount > 0 ? ` · ${overrideCount} ajustes` : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div className="tpl-level-summary">
          <div>
            <span>Plantilla</span>
            <strong>{template.name}</strong>
          </div>
          <div>
            <span>Blog</span>
            <strong>{targetBlog?.name ?? 'Multi-blog'}</strong>
          </div>
          <div>
            <span>Preset</span>
            <strong>{presetLabel}</strong>
          </div>
        </div>
      </div>
    </aside>
  );
}
