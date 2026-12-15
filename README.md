# Смотрим вместе

Совместный просмотр видео с чатом: YouTube, RuTube, VK Видео. Node.js + Socket.IO.

## Запуск
    npm install
    npm start
Откройте http://localhost:3000, скопируйте ссылку комнаты и отправьте друзьям.

## Какие ссылки понимает
- YouTube: youtube.com/watch?v=..., youtu.be/..., shorts
- RuTube: rutube.ru/video/<32 символа>/, rutube.ru/play/embed/...
- VK Видео: vk.com/video-123_456, vkvideo.ru/video-123_456, а также код «Экспортировать» (video_ext.php)

## Выкладка в интернет
Подойдёт любой хостинг с Node.js и WebSocket (Render, Railway, Fly.io, VPS).
Сборка: `npm install`, запуск: `npm start`. Нужен HTTPS. Порт берётся из PORT.

## Ограничения
- Видео должно разрешать встраивание. У VK приватные ролики не откроются.
- На RuTube и VK реклама и заставки могут сбить время: нажмите «Синхронизировать».
- В Firefox и Safari защита от трекинга может ломать плеер VK.
