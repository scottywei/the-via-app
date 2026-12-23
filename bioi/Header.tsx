import {faMoon, faSun} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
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
  if (theme !== 'BIOI') return null;

  return (
    <>
      <a
        className="bioi-brand"
        href="https://bioi.io/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="BASIC I/O INSTRUMENTS"
      >
        <span>BASIC I/O INSTRUMENTS</span>
      </a>
      <button
        type="button"
        className="bioi-mode"
        aria-label={t('Light Mode')}
        aria-pressed={light}
        title={t('Light Mode')}
        onClick={() => dispatch(toggleThemeMode())}
      >
        <FontAwesomeIcon icon={light ? faSun : faMoon} />
      </button>
    </>
  );
}
