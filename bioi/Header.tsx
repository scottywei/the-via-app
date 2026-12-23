import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getThemeMode,
  getThemeName,
  toggleThemeMode,
} from 'src/store/settingsSlice';

export function BioiHeader() {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const light = useAppSelector(getThemeMode) === 'light';
  const theme = useAppSelector(getThemeName);

  return (
    <>
      {theme === 'BIOI' && (
        <a
          className="bioi-brand"
          href="https://bioi.io/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="BASIC I/O INSTRUMENTS"
        >
          <span>BASIC I/O INSTRUMENTS</span>
        </a>
      )}
      <button
        type="button"
        className="bioi-toolbar-button bioi-mode"
        aria-label={t('Light Mode')}
        aria-pressed={light}
        title={t('Light Mode')}
        onClick={() => dispatch(toggleThemeMode())}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {light ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </>
          ) : (
            <path d="M19.9 13.5A8 8 0 1 1 10.5 4.1a6.5 6.5 0 0 0 9.4 9.4Z" />
          )}
        </svg>
      </button>
    </>
  );
}
