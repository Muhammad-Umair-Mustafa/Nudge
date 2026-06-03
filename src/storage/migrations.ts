import { getSettings, saveSettings } from './storageClient';

/**
 * Run any needed schema migrations on extension update.
 * Version is stored in settings.version.
 */
export async function runMigrations(): Promise<void> {
  const settings = await getSettings();
  let version = settings.version ?? 1;

  // Example: if (version < 2) { /* migrate */ version = 2; }

  if (settings.version !== version) {
    await saveSettings({ ...settings, version });
  }
}
