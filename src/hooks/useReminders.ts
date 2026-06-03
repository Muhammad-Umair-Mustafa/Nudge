import { useCardStore } from '../store/cardStore';

export function useReminders() {
  const { updateCard } = useCardStore();

  const setReminder = async (cardId: string, timestamp: number) => {
    const alarmId = `card_${cardId}`;
    // Clear any existing alarm
    chrome.alarms.clear(alarmId);
    // Create new alarm
    chrome.alarms.create(alarmId, { when: timestamp });
    // Update card in store
    await updateCard(cardId, { reminderAt: timestamp, alarmId });
  };

  const clearReminder = async (cardId: string) => {
    const alarmId = `card_${cardId}`;
    chrome.alarms.clear(alarmId);
    await updateCard(cardId, { reminderAt: undefined, alarmId: undefined });
  };

  const requestNotificationPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    const result = await Notification.requestPermission();
    return result === 'granted';
  };

  return { setReminder, clearReminder, requestNotificationPermission };
}
