import { FC, useEffect, useState } from 'react';
import { WikiThemeConfig, WikiThemePreset } from '../../dataAccess/WikiDataAccess';

export const WIKI_THEME_PRESET_DEFAULTS: Record<
  WikiThemePreset,
  {
    label: string;
    subtitle: string;
    icon: string;
    accentColor: string;
    buttonColor: string;
  }
> = {
  tech: {
    label: 'Tech',
    subtitle: 'Terminal Sci-Fi y neón ciberespacial',
    icon: 'fa-microchip',
    accentColor: '#00ffff',
    buttonColor: '#00f2fe',
  },
  medieval: {
    label: 'Medieval',
    subtitle: 'Pergaminos antiguos, tinta y cera dorada',
    icon: 'fa-scroll',
    accentColor: '#c98a2c',
    buttonColor: '#9a3412',
  },
  prehistoric: {
    label: 'Prehistórico',
    subtitle: 'Piedra tallada, hueso y brasas tribales',
    icon: 'fa-mountain',
    accentColor: '#e08e36',
    buttonColor: '#b45309',
  },
};

export interface WikiThemeModalProps {
  isOpen: boolean;
  campaignTitle: string;
  initialTheme: WikiThemeConfig;
  onSave: (theme: WikiThemeConfig) => void;
  onClose: () => void;
}

export const WikiThemeModal: FC<WikiThemeModalProps> = ({
  isOpen,
  campaignTitle,
  initialTheme,
  onSave,
  onClose,
}) => {
  const [preset, setPreset] = useState<WikiThemePreset>(initialTheme.preset);
  const [accentColor, setAccentColor] = useState<string>(initialTheme.accentColor || '');
  const [buttonColor, setButtonColor] = useState<string>(initialTheme.buttonColor || '');

  useEffect(() => {
    if (isOpen) {
      setPreset(initialTheme.preset);
      setAccentColor(initialTheme.accentColor || '');
      setButtonColor(initialTheme.buttonColor || '');
    }
  }, [isOpen, initialTheme]);

  if (!isOpen) return null;

  const presetDef = WIKI_THEME_PRESET_DEFAULTS[preset];

  const handleSelectPreset = (nextPreset: WikiThemePreset) => {
    setPreset(nextPreset);
    setAccentColor('');
    setButtonColor('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      preset,
      accentColor: accentColor.trim() || null,
      buttonColor: buttonColor.trim() || null,
    });
  };

  return (
    <div
      className="wiki-theme-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Configuración de temática y colores de la Wiki"
      onClick={onClose}
    >
      <div className="wiki-theme-modal" onClick={(e) => e.stopPropagation()}>
        <div className="wiki-theme-modal__header">
          <div>
            <h3>
              <i className="fas fa-sliders-h me-2" aria-hidden />
              Apariencia de Wiki
            </h3>
            <p className="wiki-theme-modal__subtitle">{campaignTitle}</p>
          </div>
          <button
            type="button"
            className="wiki-theme-modal__close"
            onClick={onClose}
            aria-label="Cerrar configuración"
          >
            <i className="fas fa-times" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="wiki-theme-modal__body">
          <div className="wiki-theme-section">
            <label className="wiki-theme-label">Temática</label>
            <div className="wiki-theme-preset-grid">
              {(Object.keys(WIKI_THEME_PRESET_DEFAULTS) as WikiThemePreset[]).map((key) => {
                const info = WIKI_THEME_PRESET_DEFAULTS[key];
                const isSelected = preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`wiki-theme-preset-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectPreset(key)}
                  >
                    <span
                      className="preset-swatch"
                      style={{
                        borderColor: info.accentColor,
                        background: info.buttonColor,
                      }}
                    >
                      <i className={`fas ${info.icon}`} aria-hidden />
                    </span>
                    <span className="preset-name">{info.label}</span>
                    <span className="preset-desc">{info.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wiki-theme-colors-grid">
            <div className="wiki-theme-color-field">
              <label className="wiki-theme-label" htmlFor="wiki-accent-color-input">
                Color de Contorno / Acento
              </label>
              <div className="wiki-color-row">
                <input
                  id="wiki-accent-color-input"
                  type="color"
                  className="wiki-color-picker"
                  value={accentColor || presetDef.accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
                <input
                  type="text"
                  className="wiki-color-hex"
                  placeholder={presetDef.accentColor}
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
                {accentColor && (
                  <button
                    type="button"
                    className="wiki-color-reset"
                    onClick={() => setAccentColor('')}
                    title="Restablecer color de temática"
                  >
                    <i className="fas fa-undo" />
                  </button>
                )}
              </div>
            </div>

            <div className="wiki-theme-color-field">
              <label className="wiki-theme-label" htmlFor="wiki-button-color-input">
                Color de Botones
              </label>
              <div className="wiki-color-row">
                <input
                  id="wiki-button-color-input"
                  type="color"
                  className="wiki-color-picker"
                  value={buttonColor || presetDef.buttonColor}
                  onChange={(e) => setButtonColor(e.target.value)}
                />
                <input
                  type="text"
                  className="wiki-color-hex"
                  placeholder={presetDef.buttonColor}
                  value={buttonColor}
                  onChange={(e) => setButtonColor(e.target.value)}
                />
                {buttonColor && (
                  <button
                    type="button"
                    className="wiki-color-reset"
                    onClick={() => setButtonColor('')}
                    title="Restablecer color de temática"
                  >
                    <i className="fas fa-undo" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="wiki-theme-modal__footer">
            <button type="button" className="btn-theme-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-theme-save">
              <i className="fas fa-check me-2" aria-hidden />
              Guardar Apariencia
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
