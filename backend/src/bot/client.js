import { Bot } from 'grammy';
import { config } from '../config.js';

export const bot = config.telegramBotToken ? new Bot(config.telegramBotToken) : null;

export function isBotEnabled() {
  return Boolean(bot);
}
